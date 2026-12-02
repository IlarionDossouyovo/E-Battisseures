import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { encryptSecret, randomToken } from "@/lib/crypto";
import { generateTotpSecret, totpUri } from "@/lib/totp";
import { appendAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { requestMeta } from "@/lib/auth-context";

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(30).optional(),
  company: z.string().max(120).optional(),
  referralCode: z.string().max(40).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  if (!rateLimit(`register:${ip}`, 5, 60 * 60_000).ok) {
    return NextResponse.json({ error: "Trop de créations de compte. Réessayez plus tard." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Un compte existe déjà pour cet e-mail." }, { status: 409 });

  const secret = generateTotpSecret();
  const referral = parsed.data.referralCode
    ? await db.user.findUnique({ where: { referralCode: parsed.data.referralCode.trim().toUpperCase() } })
    : null;

  const user = await db.user.create({
    data: {
      email,
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
      role: parsed.data.company ? "CLIENT_PRO" : "CLIENT_PARTICULIER",
      referralCode: `EBAT-${randomToken(3).replace(/[^A-Z0-9]/gi, "").toUpperCase()}`,
      totpSecret: encryptSecret(secret),
      totpEnabled: false,
    },
  });

  if (referral && referral.id !== user.id) {
    await db.referral.create({
      data: { referrerId: referral.id, refereeId: user.id, code: referral.referralCode!, status: "PENDING" },
    });
  }

  const meta = await requestMeta();
  await appendAudit({
    actorId: user.id,
    actorRole: user.role,
    action: "ACCOUNT_CREATED",
    entity: "User",
    entityId: user.id,
    ip: meta.ip,
    userAgent: meta.userAgent,
    metadata: { referredBy: referral?.referralCode ?? null },
  });

  return NextResponse.json(
    {
      email: user.email,
      secret,
      otpauth: totpUri(secret, user.email),
      message: "Scannez le secret dans votre application d'authentification, puis confirmez avec un code.",
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
