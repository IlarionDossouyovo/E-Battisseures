import "dotenv/config";
import { db } from "../lib/db";
import { canonicalJson } from "../lib/audit";
import { sha256Hex } from "../lib/crypto";

/**
 * Recalcule la chaîne d'audit avec le JSON canonique.
 * Nécessaire une fois après la correction du hash : JSONB réordonnait les clés
 * de `metadata`, ce qui invalidait les entrées contenant plusieurs clés.
 */
async function main() {
  const result = await db.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(hashtext('ebat_audit_chain'))`);
      const logs = await tx.auditLog.findMany({ orderBy: { seq: "asc" } });
      let prev: string | null = null;
      let updated = 0;
      for (const log of logs) {
        const payload = canonicalJson({
          actorId: log.actorId,
          actorRole: log.actorRole,
          action: log.action,
          entity: log.entity,
          entityId: log.entityId,
          metadata: log.metadata ?? {},
          severity: log.severity,
          createdAt: log.createdAt.toISOString(),
        });
        const hash = sha256Hex(`${prev ?? "GENESIS"}|${payload}`);
        if (hash !== log.hash || prev !== log.prevHash) {
          await tx.auditLog.update({ where: { id: log.id }, data: { hash, prevHash: prev } });
          updated += 1;
        }
        prev = hash;
      }
      return { total: logs.length, updated };
    },
    { timeout: 120_000 },
  );
  console.log(`Chaîne recalculée : ${result.updated}/${result.total} entrées mises à jour.`);
  await db.$disconnect();
}

main().catch(async (error) => {
  console.error("Réparation impossible :", error);
  await db.$disconnect();
  process.exit(1);
});
