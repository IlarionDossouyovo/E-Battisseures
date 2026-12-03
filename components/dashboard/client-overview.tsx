import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatXof } from "@/lib/money";
import { orderStatusLabel, projectStatusLabel, roleLabel } from "@/lib/labels";
import { env } from "@/lib/env";
import type { getClientDashboard } from "@/lib/dashboard";

type Data = Awaited<ReturnType<typeof getClientDashboard>>;

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="surface p-4">
      <p className="text-[10.5px] uppercase tracking-wider faint">{label}</p>
      <p className="kpi-value mt-1.5">{value}</p>
      <p className="text-[11px] faint">{hint}</p>
    </div>
  );
}

export function ClientOverview({ data }: { data: Data }) {
  const referralUrl = `${env.appUrl}/?parrain=${data.user?.referralCode ?? ""}`;

  return (
    <div className="container-ebat py-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Espace client</p>
          <h1 className="display mt-1 text-[32px]">{data.user?.name ?? "Mon espace"}</h1>
          <p className="mt-1 text-sm muted">
            {data.user?.organisation?.name ?? "Compte particulier"} · <span className="badge">{roleLabel(data.user?.role ?? "CLIENT_PARTICULIER")}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/estimation" className="btn btn-sm"><Icon name="doc" size={14} /> Analyser un document</Link>
          <Link href="/catalogue" className="btn btn-primary btn-sm">Nouvelle commande</Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Commandes" value={String(data.orders.length)} hint={`${data.openOrders.length} en cours`} />
        <Kpi label="Total dépensé" value={formatXof(data.totalSpent)} hint="hors commandes annulées" />
        <Kpi label="Projets chantier" value={String(data.projects.length)} hint="métrés et documents" />
        <Kpi label="Devis" value={String(data.quotes.length)} hint="10 derniers devis" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_0.45fr]">
        <div className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <h2 className="text-sm font-semibold">Mes dernières commandes</h2>
            <Link href="/espace/commandes" className="text-[11.5px] font-semibold hover:underline" style={{ color: "var(--accent-strong)" }}>Tout voir</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>N°</th><th>Date</th><th>Statut</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {data.orders.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td><Link href={`/commande/${order.id}`} className="mono hover:underline">{order.number}</Link></td>
                    <td className="text-[11.5px] faint">{order.createdAt.toLocaleDateString("fr-FR")}</td>
                    <td><span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : ""}`}>{orderStatusLabel(order.status)}</span></td>
                    <td className="text-right font-semibold">{formatXof(order.totalXof)}</td>
                  </tr>
                ))}
                {data.orders.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-sm muted">Aucune commande pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface p-5">
            <h2 className="text-sm font-semibold">Parrainage</h2>
            <p className="mt-1 text-xs muted">5 000 FCFA pour vous et 5 000 FCFA pour votre filleul.</p>
            <p className="mono mt-3 break-all rounded-lg border p-2.5 text-[11px]" style={{ background: "var(--bg-elevated)" }}>{referralUrl}</p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Rejoignez E-Bâtisseurs avec mon code ${data.user?.referralCode} : ${referralUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-3 w-full"
            >
              <Icon name="whatsapp" size={15} /> Partager mon lien
            </a>
            <p className="mt-2 text-[11px] faint">{data.referrals.length} filleul(s) · {data.user?.referralCode}</p>
          </div>

          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Mes devis</h2>
              <Link href="/espace/devis" className="text-[11px] hover:underline" style={{ color: "var(--accent-strong)" }}>Tout voir</Link>
            </div>
            <div className="mt-2 space-y-2">
              {data.quotes.slice(0, 4).map((quote) => (
                <Link key={quote.id} href={`/devis/${quote.token}`} className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-[11.5px] hover:underline" style={{ background: "var(--bg-elevated)" }}>
                  <span className="mono">{quote.number}</span>
                  <span className="font-semibold">{formatXof(quote.totalXof)}</span>
                </Link>
              ))}
              {data.quotes.length === 0 && <p className="text-xs muted">Aucun devis.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Projets chantier</h2>
            <Link href="/espace/projets" className="text-[11px] hover:underline" style={{ color: "var(--accent-strong)" }}>Gérer</Link>
          </div>
          <div className="mt-3 space-y-2">
            {data.projects.slice(0, 4).map((project) => (
              <div key={project.id} className="rounded-lg border p-3" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12.5px] font-semibold">{project.name}</p>
                  <span className="badge badge-accent">{projectStatusLabel(project.status)}</span>
                </div>
                <p className="mt-1 text-[11px] faint">{project.city ?? "—"} · budget {formatXof(project.budgetXof)} · {project._count.metres} métré(s)</p>
              </div>
            ))}
            {data.projects.length === 0 && <p className="text-xs muted">Aucun projet. Créez-en un depuis l&apos;estimation de chantier.</p>}
          </div>
        </div>

        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Sécurité du compte</h2>
          <ul className="mt-3 space-y-2 text-[12px] muted">
            <li className="flex items-center gap-2"><Icon name="shield" size={14} style={{ color: "var(--ok)" }} /> Authentification forte active</li>
            <li className="flex items-center gap-2"><Icon name="lock" size={14} style={{ color: "var(--ok)" }} /> Sessions courtes, révocation serveur</li>
            <li className="flex items-center gap-2"><Icon name="check" size={14} style={{ color: "var(--ok)" }} /> Actions journalisées avec chaîne de hash</li>
          </ul>
          <p className="mt-4 text-[11px] faint">Les agents IA internes restent réservés au fondateur.</p>
        </div>
      </div>
    </div>
  );
}
