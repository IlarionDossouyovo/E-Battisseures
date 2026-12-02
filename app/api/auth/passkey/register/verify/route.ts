import { NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { appendAudit } from "@/lib/audit";
import { requirePrincipal, requestMeta } from "@/lib/auth-context";
import { clearChallengeCookie, readChallengeCookie, rpConfig } from "@/lib/webauthn";

export async function POST(request: Request) {
  const principal = await requirePrincipal();
  const challenge = await readChallengeCookie();
  if (!challenge) return NextResponse.json({ error: "Challenge expiré" }, { status: 400 });

  const body = (await request.json().catch(() => null)) as { response?: RegistrationResponseJSON; label?: string } | null;
  if (!body?.response) return NextResponse.json({ error: "Réponse WebAuthn manquante" }, { status: 400 });

  try {
    const verification = await verifyRegistrationResponse({
      response: body.response,
      expectedChallenge: challenge,
      expectedOrigin: rpConfig.origin,
      expectedRPID: rpConfig.rpID,
    });
    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json({ error: "Vérification passkey échouée" }, { status: 400 });
    }
    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    await db.passkey.create({
      data: {
        userId: principal.id,
        credentialId: credential.id,
        publicKey: Buffer.from(credential.publicKey),
        counter: BigInt(credential.counter),
        transports: credential.transports?.join(",") ?? null,
        deviceType: credentialDeviceType,
        backedUp: credentialBackedUp,
        label: body.label?.slice(0, 80) ?? null,
      },
    });
    await clearChallengeCookie();
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "PASSKEY_REGISTERED",
      entity: "Passkey",
      entityId: credential.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
      severity: "WARNING",
    });
    return NextResponse.json({ verified: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Erreur passkey" }, { status: 400 });
  }
}
