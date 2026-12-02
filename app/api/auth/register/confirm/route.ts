import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { decryptSecret } from "@/lib/crypto";
import { verifyTotp } from "@/lib/totp";
import { createSession, SESSION_COOKIE } from "@/lib/session";
import { appendAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { env } from "@/lib/env";

const schema = z.object({ email: z.string().email(), code: z.string().length(6) });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  const userAgent = request.headers.get("user-agent");
  if (!rateLimit(`register-confirm:${ip}`, 10, 15 * 60_000).ok) {
    return NextResponse.json({ error: "Trop de tentatives" }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !user.totpSecret) return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });
  if (user.totpEnabled) return NextResponse.json({ error: "Compte déjà activé. Connectez-vous." }, { status: 409 });

  if (!verifyTotp(decryptSecret(user.totpSecret), parsed.data.code)) {
    return NextResponse.json({ error: "Code invalide ou expiré" }, { status: 401 });
  }

  await db.user.update({ where: { id: user.id }, data: { totpEnabled: true, lastLoginAt: new Date() } });
  const { token, expiresAt } = await createSession(user.id, { ip, userAgent });
  await appendAudit({
    actorId: user.id,
    actorRole: user.role,
    action: "ACCOUNT_ACTIVATED",
    entity: "User",
    entityId: user.id,
    ip,
    userAgent,
    severity: "WARNING",
  });

  const res = NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.appUrl.startsWith("https://"),
    path: "/",
    expires: expiresAt,
  });
  return res;
}
