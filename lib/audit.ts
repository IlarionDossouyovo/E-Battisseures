import type { AuditSeverity, Prisma } from "@prisma/client";
import { db } from "./db";
import { sha256Hex } from "./crypto";

export type AuditInput = {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entity?: string;
  entityId?: string;
  ip?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
  severity?: AuditSeverity;
};

/**
 * Journal immuable : chaque entrée chaîne le hash de la précédente.
 * Le verrou consultatif sérialise les écritures concurrentes pour éviter les fourches.
 */
function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      if (source[key] !== undefined) sorted[key] = canonicalValue(source[key]);
    }
    return sorted;
  }
  return value;
}

/** JSON stable : JSONB réordonne les clés, le hash doit être indépendant de cet ordre. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(canonicalValue(value));
}

function auditPayload(log: {
  actorId: string | null;
  actorRole: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  metadata: unknown;
  severity: string;
  createdAt: Date;
}) {
  return canonicalJson({
    actorId: log.actorId,
    actorRole: log.actorRole,
    action: log.action,
    entity: log.entity,
    entityId: log.entityId,
    metadata: log.metadata ?? {},
    severity: log.severity,
    createdAt: log.createdAt.toISOString(),
  });
}

export async function appendAudit(input: AuditInput) {
  return db.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(hashtext('ebat_audit_chain'))`);
    const last = await tx.auditLog.findFirst({ orderBy: { seq: "desc" }, select: { hash: true } });
    const createdAt = new Date();
    const payload = auditPayload({
      actorId: input.actorId ?? null,
      actorRole: input.actorRole ?? null,
      action: input.action,
      entity: input.entity ?? null,
      entityId: input.entityId ?? null,
      metadata: input.metadata ?? {},
      severity: input.severity ?? "INFO",
      createdAt,
    });
    const prevHash = last?.hash ?? null;
    const hash = sha256Hex(`${prevHash ?? "GENESIS"}|${payload}`);
    return tx.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entity: input.entity ?? null,
        entityId: input.entityId ?? null,
        ip: input.ip ?? null,
        userAgent: input.userAgent ?? null,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
        severity: input.severity ?? "INFO",
        prevHash,
        hash,
        createdAt,
      },
    });
  });
}

export async function verifyAuditChain(limit = 5000): Promise<{ valid: boolean; checked: number; brokenAt?: string }> {
  const logs = await db.auditLog.findMany({ orderBy: { seq: "asc" }, take: limit });
  let prev: string | null = null;
  for (const log of logs) {
    const payload = auditPayload(log);
    const expected = sha256Hex(`${prev ?? "GENESIS"}|${payload}`);
    if (expected !== log.hash) return { valid: false, checked: logs.length, brokenAt: log.id };
    prev = log.hash;
  }
  return { valid: true, checked: logs.length };
}
