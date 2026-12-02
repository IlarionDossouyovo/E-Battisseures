import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPrincipal, requireFounder } from "@/lib/auth-context";
import { verifyAuditChain } from "@/lib/audit";
import { db } from "@/lib/db";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Journal d'audit", robots: { index: false, follow: false } };

export default async function AuditPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/tour-de-controle/audit");
  if (principal.role !== "FOUNDER") {
    await requireFounder().catch(() => null);
    redirect("/espace?acces=refuse");
  }

  const [logs, chain] = await Promise.all([
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 120 }),
    verifyAuditChain(5000),
  ]);

  return (
    <div className="container-ebat py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-strong)" }}>Sécurité · traçabilité</p>
          <h1 className="display mt-1 text-[32px]">Journal d'audit</h1>
          <p className="mt-1 text-sm muted">Qui, quoi, quand, quel agent, entrées/sorties et coût. Chaîne de hash immuable.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge ${chain.valid ? "badge-ok" : "badge-danger"}`}>
            <Icon name={chain.valid ? "check" : "close"} size={13} /> {chain.valid ? `Chaîne intègre (${chain.checked})` : "Rupture détectée"}
          </span>
          <Link href="/tour-de-controle" className="btn btn-sm">Retour</Link>
        </div>
      </div>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data">
            <thead>
              <tr><th>Horodatage</th><th>Acteur</th><th>Action</th><th>Entité</th><th>Gravité</th><th>Hash</th></tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap text-[11.5px] faint">{log.createdAt.toLocaleString("fr-FR")}</td>
                  <td>
                    <p className="text-[12px] font-medium">{log.actorRole ?? "—"}</p>
                    <p className="mono text-[10px] faint">{log.actorId?.slice(0, 12) ?? "système"}</p>
                  </td>
                  <td className="mono text-[11.5px]">{log.action}</td>
                  <td className="text-[11.5px]">{log.entity ?? "—"}<span className="block text-[10px] faint">{log.entityId?.slice(0, 14)}</span></td>
                  <td>
                    <span className={`badge ${log.severity === "CRITICAL" ? "badge-danger" : log.severity === "WARNING" ? "badge-warn" : "badge-ok"}`}>
                      {log.severity}
                    </span>
                  </td>
                  <td className="mono text-[10px] faint">{log.hash.slice(0, 14)}…</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
