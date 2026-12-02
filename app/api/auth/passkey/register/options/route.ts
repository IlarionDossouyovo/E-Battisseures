import { NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { requirePrincipal } from "@/lib/auth-context";
import { rpConfig, setChallengeCookie } from "@/lib/webauthn";

export async function POST() {
  const principal = await requirePrincipal();
  const passkeys = await db.passkey.findMany({ where: { userId: principal.id } });

  const options = await generateRegistrationOptions({
    rpName: rpConfig.rpName,
    rpID: rpConfig.rpID,
    userID: new TextEncoder().encode(principal.id),
    userName: principal.email,
    userDisplayName: principal.name,
    attestationType: "none",
    excludeCredentials: passkeys.map((p) => ({
      id: p.credentialId,
      transports: p.transports ? (p.transports.split(",") as AuthenticatorTransport[]) : undefined,
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });

  await setChallengeCookie(options.challenge);
  return NextResponse.json(options);
}

type AuthenticatorTransport = "usb" | "nfc" | "ble" | "internal" | "hybrid";
