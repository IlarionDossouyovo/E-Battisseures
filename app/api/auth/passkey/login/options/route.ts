import { NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { rpConfig, setChallengeCookie } from "@/lib/webauthn";

const schema = z.object({ email: z.string().email() });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  if (!rateLimit(`passkey:${ip}`, 15, 5 * 60_000).ok) {
    return NextResponse.json({ error: "Trop de tentatives" }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "E-mail requis" }, { status: 400 });

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() }, include: { passkeys: true } });
  if (!user || !user.passkeys.length) {
    return NextResponse.json({ error: "Aucune passkey pour ce compte" }, { status: 404 });
  }

  const options = await generateAuthenticationOptions({
    rpID: rpConfig.rpID,
    userVerification: "preferred",
    allowCredentials: user.passkeys.map((p) => ({
      id: p.credentialId,
      transports: p.transports ? (p.transports.split(",") as AuthenticatorTransport[]) : undefined,
    })),
  });
  await setChallengeCookie(options.challenge);
  return NextResponse.json(options);
}

type AuthenticatorTransport = "usb" | "nfc" | "ble" | "internal" | "hybrid";
