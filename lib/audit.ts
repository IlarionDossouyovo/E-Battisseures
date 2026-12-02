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
export async function appendAudit(input: AuditInput) {
  return db.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(hashtext('ebat_audit_chain'))`);
    const last = await tx.auditLog.findFirst({ orderBy: { createdAt: "desc" }, select: { hash: true } });
    const createdAt = new Date();
    const payload = JSON.stringify({
      actorId: input.actorId ?? null,
      actorRole: input.actorRole ?? null,
      action: input.action,
      entity: input.entity ?? null,
      entityId: input.entityId ?? null,
      metadata: input.metadata ?? {},
      severity: input.severity ?? "INFO",
      createdAt: createdAt.toISOString(),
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
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "asc" }, take: limit });
  let prev: string | null = null;
  for (const log of logs) {
    const payload = JSON.stringify({
      actorId: log.actorId,
      actorRole: log.actorRole,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId,
      metadata: log.metadata,
      severity: log.severity,
      createdAt: log.createdAt.toISOString(),
    });
    const expected = sha256Hex(`${prev ?? "GENESIS"}|${payload}`);
    if (expected !== log.hash) return { valid: false, checked: logs.length, brokenAt: log.id };
    prev = log.hash;
  }
  return { valid: true, checked: logs.length };
}
