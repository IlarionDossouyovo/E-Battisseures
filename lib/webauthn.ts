import { cookies } from "next/headers";
import { env } from "./env";
import { hmacHex, safeEqual } from "./crypto";

export const CHALLENGE_COOKIE = "ebat_webauthn_challenge";
const MAX_AGE = 300;

export function signChallenge(challenge: string): string {
  return `${challenge}.${hmacHex(env.authSecret, challenge)}`;
}

export async function setChallengeCookie(challenge: string) {
  const store = await cookies();
  store.set(CHALLENGE_COOKIE, signChallenge(challenge), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.appUrl.startsWith("https://"),
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function readChallengeCookie(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(CHALLENGE_COOKIE)?.value;
  if (!raw) return null;
  const [challenge, signature] = raw.split(".");
  if (!challenge || !signature) return null;
  if (!safeEqual(signature, hmacHex(env.authSecret, challenge))) return null;
  return challenge;
}

export async function clearChallengeCookie() {
  const store = await cookies();
  store.delete(CHALLENGE_COOKIE);
}

export const rpConfig = {
  rpID: env.webauthnRpId,
  rpName: env.webauthnRpName,
  origin: env.webauthnOrigin,
};
