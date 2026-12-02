import { NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { appendAudit } from "@/lib/audit";
import { createSession, SESSION_COOKIE } from "@/lib/session";
import { clearChallengeCookie, readChallengeCookie, rpConfig } from "@/lib/webauthn";
import { env } from "@/lib/env";

const schema = z.object({
  email: z.string().email(),
  response: z.record(z.string(), z.unknown()),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  const userAgent = request.headers.get("user-agent");
  const challenge = await readChallengeCookie();
  if (!challenge) return NextResponse.json({ error: "Challenge expiré" }, { status: 400 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user) return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 });

  const response = parsed.data.response as unknown as AuthenticationResponseJSON;
  const passkey = await db.passkey.findUnique({ where: { credentialId: response.id } });
  if (!passkey || passkey.userId !== user.id) {
    return NextResponse.json({ error: "Passkey inconnue" }, { status: 401 });
  }

  try {
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: rpConfig.origin,
      expectedRPID: rpConfig.rpID,
      credential: {
        id: passkey.credentialId,
        publicKey: new Uint8Array(passkey.publicKey),
        counter: Number(passkey.counter),
        transports: passkey.transports ? (passkey.transports.split(",") as AuthenticatorTransport[]) : undefined,
      },
    });
    if (!verification.verified) return NextResponse.json({ error: "Authentification échouée" }, { status: 401 });

    await db.passkey.update({
      where: { id: passkey.id },
      data: { counter: BigInt(verification.authenticationInfo.newCounter), lastUsedAt: new Date() },
    });
    await db.user.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } });
    const { token, expiresAt } = await createSession(user.id, { ip, userAgent });
    await clearChallengeCookie();
    await appendAudit({
      actorId: user.id,
      actorRole: user.role,
      action: "LOGIN_SUCCESS",
      entity: "User",
      entityId: user.id,
      ip,
      userAgent,
      metadata: { method: "passkey" },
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
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Erreur passkey" }, { status: 401 });
  }
}

type AuthenticatorTransport = "usb" | "nfc" | "ble" | "internal" | "hybrid";
