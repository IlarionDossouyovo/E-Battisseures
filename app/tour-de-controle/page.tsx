import Link from "next/link";
import { orderStatusLabel } from "@/lib/labels";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPrincipal, requireFounder } from "@/lib/auth-context";
import { agentDashboard } from "@/lib/agents/runtime";
import { agentsEnabled } from "@/lib/settings";
import { orderStats } from "@/lib/orders";
import { stockAlerts } from "@/lib/catalog";
import { verifyAuditChain } from "@/lib/audit";
import { db } from "@/lib/db";
import { formatXof } from "@/lib/money";
import { AgentConsole } from "@/components/agent-console";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tour de contrôle 360", robots: { index: false, follow: false } };

export default async function ControlTowerPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/tour-de-controle");
  if (principal.role !== "FOUNDER") {
    await requireFounder().catch(() => null);
    redirect("/espace?acces=refuse");
  }

  const [dashboard, stats, alerts, chain, enabled, users, invoices, recentOrders] = await Promise.all([
    agentDashboard(),
    orderStats(),
    stockAlerts(),
    verifyAuditChain(1000),
    agentsEnabled(),
    db.user.count(),
    db.invoice.aggregate({ where: { status: "ISSUED" }, _sum: { totalXof: true }, _count: { _all: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { lines: true } }),
  ]);

  const pendingApprovals = dashboard.approvals.length;
  const criticalAlerts = dashboard.alerts.filter((a) => a.severity === "CRITICAL").length;

  return (
    <div className="container-ebat py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-strong)" }}>
            AIs 360 · accès exclusif fondateur
          </p>
          <h1 className="display mt-1 text-[34px]">Tour de contrôle</h1>
          <p className="mt-1 text-sm muted">Brief matinal, alertes classées, approbations et journal immuable.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/tour-de-controle/audit" className="btn btn-sm"><Icon name="shield" size={14} /> Journal d'audit</Link>
          <span className={`badge ${enabled ? "badge-ok" : "badge-danger"}`}>
            <span className={enabled ? "live-dot" : ""} /> {enabled ? "Agents actifs" : "Kill switch actif"}
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Chiffre d'affaires 30 j", formatXof(stats.revenue30Xof), `${stats.orders30} commandes`, "chart"],
          ["Panier moyen", formatXof(stats.averageBasketXof), "sur 30 jours", "trend"],
          ["Approbations en attente", String(pendingApprovals), "actions d'agents", "check"],
          ["Impayés", formatXof(invoices._sum.totalXof ?? 0), `${invoices._count._all} facture(s) émise(s)`, "doc"],
        ].map(([label, value, hint, icon]) => (
          <div key={label} className="surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] uppercase tracking-[0.1em] faint">{label}</p>
              <Icon name={icon} size={15} style={{ color: "var(--accent)" }} />
            </div>
            <p className="kpi-value mt-2">{value}</p>
            <p className="mt-1 text-[11px] faint">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
        <div className="surface p-5">
          <div className="flex items-center gap-2">
            <Icon name="spark" size={16} style={{ color: "var(--accent)" }} />
            <h2 className="text-sm font-semibold">Brief matinal</h2>
            <span className="badge">généré à {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <div className="mt-3 space-y-2 text-[13px] leading-relaxed">
            <p>
              <strong>{formatXof(stats.revenue30Xof)}</strong> de chiffre d'affaires sur 30 jours, {stats.orders30} commande(s),
              panier moyen <strong>{formatXof(stats.averageBasketXof)}</strong>.
            </p>
            <p>
              <strong>{alerts.length}</strong> référence(s) sous le seuil de stock. <strong>{invoices._count._all}</strong> facture(s)
              émise(s) non réglée(s) pour <strong>{formatXof(invoices._sum.totalXof ?? 0)}</strong>.
            </p>
            <p>
              <strong>{pendingApprovals}</strong> action(s) attendent votre décision explicite.
              Coût IA du mois : <strong>{formatXof(dashboard.monthSpendXof)}</strong>.
            </p>
            <p className="text-[12px] faint">
              Chaîne d'audit : {chain.valid ? `intègre (${chain.checked} entrées vérifiées)` : "RUPTURE DÉTECTÉE"} ·
              {" "}{users} utilisateurs · {criticalAlerts} alerte(s) critique(s).
            </p>
          </div>
        </div>

        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Alertes</h2>
          <div className="mt-3 space-y-2">
            {dashboard.alerts.slice(0, 5).map((alert) => (
              <div key={alert.id} className="rounded-lg border p-2.5" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12px] font-medium">{alert.title}</p>
                  <span className={`badge ${alert.severity === "CRITICAL" ? "badge-danger" : alert.severity === "WARNING" ? "badge-warn" : ""}`}>
                    {alert.severity}
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] faint">{alert.message}</p>
              </div>
            ))}
            {dashboard.alerts.length === 0 && <p className="text-xs muted">Aucune alerte ouverte.</p>}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <AgentConsole
          initialApprovals={dashboard.approvals.map((a) => ({
            id: a.id,
            tool: a.action.tool,
            agent: a.action.agent.name,
            amountXof: a.action.amountXof,
            riskLevel: a.action.riskLevel,
            summary: (a.action.result as { summary?: string })?.summary ?? null,
            createdAt: a.createdAt.toISOString(),
          }))}
          initialRuns={dashboard.runs.map((r) => ({
            id: r.id,
            agent: r.agent.name,
            status: r.status,
            input: r.input,
            output: r.output,
            costXof: r.costXof,
            durationMs: r.durationMs,
            blockedReason: r.blockedReason,
            createdAt: r.createdAt.toISOString(),
          }))}
          initialEnabled={enabled}
          monthSpendXof={dashboard.monthSpendXof}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <h2 className="text-sm font-semibold">Dernières commandes</h2>
            <span className="badge">{recentOrders.length}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>Commande</th><th>Client</th><th>Statut</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><Link href={`/commande/${order.id}`} className="mono hover:underline">{order.number}</Link></td>
                    <td>{order.customerName}</td>
                    <td><span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : ""}`}>{orderStatusLabel(order.status)}</span></td>
                    <td className="text-right font-semibold">{formatXof(order.totalXof)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Agents AIs 360</h2>
          <div className="mt-3 space-y-2">
            {dashboard.agents.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between rounded-lg border px-2.5 py-2" style={{ background: "var(--bg-elevated)" }}>
                <div>
                  <p className="text-[11.5px] font-medium">{agent.name}</p>
                  <p className="text-[10px] faint">{agent.tools.length} outil(s) autorisés</p>
                </div>
                <span className="badge badge-accent">{agent.maxAutonomy}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
