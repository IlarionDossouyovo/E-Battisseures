import { cookies, headers } from "next/headers";
import { AccessDeniedError, assertFounder } from "./rbac";
import { appendAudit } from "./audit";
import { SESSION_COOKIE, hasFreshStepUp, resolveSession, type SessionPrincipal } from "./session";
import { db } from "./db";

export async function getPrincipal(): Promise<SessionPrincipal | null> {
  const store = await cookies();
  return resolveSession(store.get(SESSION_COOKIE)?.value);
}

export async function requestMeta() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? null,
    userAgent: h.get("user-agent"),
  };
}

export async function requirePrincipal(): Promise<SessionPrincipal> {
  const principal = await getPrincipal();
  if (!principal) throw new AccessDeniedError("Authentification requise", "NOT_AUTHENTICATED");
  return principal;
}

/**
 * Refus par défaut du domaine agents : tout non-fondateur reçoit 403,
 * l'événement est journalisé et une alerte critique est créée.
 */
export async function requireFounder(): Promise<SessionPrincipal> {
  const principal = await getPrincipal();
  try {
    assertFounder(principal);
  } catch (error) {
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal?.id ?? null,
      actorRole: principal?.role ?? "ANONYME",
      action: "AGENT_ACCESS_DENIED",
      entity: "AgentDomain",
      ip: meta.ip,
      userAgent: meta.userAgent,
      severity: "CRITICAL",
      metadata: { reason: error instanceof Error ? error.message : "refus" },
    });
    await db.alert.create({
      data: {
        type: "ACCES_AGENTS_REFUSE",
        severity: "CRITICAL",
        title: "Tentative d'accès au domaine agents",
        message: `Rôle ${principal?.role ?? "ANONYME"} refusé sur le domaine réservé au fondateur.`,
      },
    });
    throw error;
  }
  return principal;
}

export async function requireFounderStepUp(): Promise<SessionPrincipal> {
  const principal = await requireFounder();
  if (!hasFreshStepUp(principal)) {
    throw new AccessDeniedError("Ré-authentification forte requise", "STEP_UP_REQUIRED");
  }
  return principal;
}

export function forbiddenResponse(error: unknown) {
  const status = error instanceof AccessDeniedError ? error.status : 500;
  const message = error instanceof Error ? error.message : "Erreur interne";
  const code = error instanceof AccessDeniedError ? error.code : status === 403 ? "FORBIDDEN" : "ERROR";
  return Response.json({ error: message, code }, { status });
}
