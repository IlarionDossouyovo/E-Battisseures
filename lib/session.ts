import type { Role, User } from "@prisma/client";
import { db } from "./db";
import { env } from "./env";
import { randomToken, sha256Hex } from "./crypto";

export const SESSION_COOKIE = "ebat_session";

export type SessionPrincipal = {
  id: string;
  email: string;
  name: string;
  role: Role;
  sessionId: string;
  stepUpAt: Date | null;
};

export async function createSession(
  userId: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + env.sessionTtlMinutes * 60_000);
  const session = await db.session.create({
    data: {
      userId,
      tokenHash: sha256Hex(token),
      expiresAt,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent?.slice(0, 400) ?? null,
    },
  });
  return { token, session, expiresAt };
}

export async function resolveSession(token: string | undefined | null): Promise<SessionPrincipal | null> {
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: sha256Hex(token) },
    include: { user: true },
  });
  if (!session || session.revokedAt || session.expiresAt.getTime() <= Date.now()) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
    sessionId: session.id,
    stepUpAt: session.stepUpAt,
  };
}

export async function revokeSession(sessionId: string) {
  await db.session.update({ where: { id: sessionId }, data: { revokedAt: new Date() } }).catch(() => null);
}

export async function markStepUp(sessionId: string) {
  await db.session.update({ where: { id: sessionId }, data: { stepUpAt: new Date() } });
}

export function hasFreshStepUp(session: SessionPrincipal): boolean {
  if (!session.stepUpAt) return false;
  return Date.now() - session.stepUpAt.getTime() <= env.stepUpTtlMinutes * 60_000;
}

export function publicUser(user: Pick<User, "id" | "email" | "name" | "role" | "referralCode">) {
  return { id: user.id, email: user.email, name: user.name, role: user.role, referralCode: user.referralCode };
}
