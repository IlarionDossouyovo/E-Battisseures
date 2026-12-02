import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { decryptSecret } from "@/lib/crypto";
import { verifyPassword } from "@/lib/password";
import { verifyTotp } from "@/lib/totp";
import { appendAudit } from "@/lib/audit";
import { createSession, SESSION_COOKIE } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { env } from "@/lib/env";

const schema = z
  .object({
    email: z.string().email(),
    password: z.string().min(1).max(200).optional(),
    code: z.string().regex(/^\d{6}$/, "Code à 6 chiffres requis").optional(),
  })
  .refine((data) => Boolean(data.password || data.code), { message: "Mot de passe ou code requis" });

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  const userAgent = request.headers.get("user-agent");
  const limit = rateLimit(`login:${ip}`, 10, 5 * 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Trop de tentatives. Réessayez plus tard." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Identifiants invalides" }, { status: 400 });

  const email = parsed.data.email.toLowerCase().trim();
  const user = await db.user.findUnique({ where: { email } });
  const genericError = NextResponse.json({ error: "Identifiants invalides" }, { status: 401 });

  if (!user) {
    await appendAudit({ action: "LOGIN_FAILED", actorRole: "ANONYME", ip, userAgent, severity: "WARNING", metadata: { email } });
    return genericError;
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return NextResponse.json({ error: "Compte temporairement verrouillé" }, { status: 423 });
  }

  const method = parsed.data.password ? "password" : "totp";
  let valid = false;
  if (parsed.data.password) {
    valid = await verifyPassword(parsed.data.password, user.passwordHash);
  } else if (parsed.data.code && user.totpEnabled && user.totpSecret) {
    valid = verifyTotp(decryptSecret(user.totpSecret), parsed.data.code);
  }

  if (!valid) {
    const attempts = user.failedAttempts + 1;
    await db.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: attempts,
        lockedUntil: attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
      },
    });
    await appendAudit({
      actorId: user.id,
      actorRole: user.role,
      action: "LOGIN_FAILED",
      ip,
      userAgent,
      severity: attempts >= MAX_ATTEMPTS ? "CRITICAL" : "WARNING",
      metadata: { attempts, method },
    });
    if (attempts >= MAX_ATTEMPTS) {
      await db.alert.create({
        data: {
          type: "COMPTE_VERROUILLE",
          severity: "CRITICAL",
          title: "Verrouillage après échecs de connexion",
          message: `${user.email} verrouillé ${LOCK_MINUTES} minutes après ${attempts} échecs.`,
          entity: "User",
          entityId: user.id,
        },
      });
    }
    return genericError;
  }

  await db.user.update({
    where: { id: user.id },
    data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  const { token, expiresAt } = await createSession(user.id, { ip, userAgent });

  await appendAudit({
    actorId: user.id,
    actorRole: user.role,
    action: "LOGIN_SUCCESS",
    entity: "User",
    entityId: user.id,
    ip,
    userAgent,
    metadata: { method },
  });
  await db.alert.create({
    data: {
      type: "NOUVELLE_CONNEXION",
      severity: "INFO",
      title: "Nouvelle connexion",
      message: `${user.email} s'est connecté (${ip}).`,
      entity: "User",
      entityId: user.id,
    },
  });

  const response = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, referralCode: user.referralCode },
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.appUrl.startsWith("https://"),
    path: "/",
    expires: expiresAt,
  });
  return response;
}
