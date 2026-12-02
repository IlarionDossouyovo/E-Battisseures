import Link from "next/link";
import { orderStatusLabel, paymentMethodLabel, projectStatusLabel } from "@/lib/labels";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPrincipal } from "@/lib/auth-context";
import { db } from "@/lib/db";
import { formatXof } from "@/lib/money";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mon espace" };

export default async function ClientSpacePage({ searchParams }: { searchParams: Promise<{ acces?: string }> }) {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace");
  const params = await searchParams;

  const [orders, projects, quotes, referrals, user] = await Promise.all([
    db.order.findMany({ where: { userId: principal.id }, orderBy: { createdAt: "desc" }, include: { lines: true, invoices: true } }),
    db.project.findMany({ where: { userId: principal.id }, include: { _count: { select: { metres: true, documents: true } } }, orderBy: { createdAt: "desc" } }),
    db.quote.findMany({ where: { userId: principal.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.referral.findMany({ where: { referrerId: principal.id }, include: { referee: { select: { name: true } } } }),
    db.user.findUnique({ where: { id: principal.id }, include: { organisation: true } }),
  ]);

  const totalSpent = orders.filter((o) => o.status !== "CANCELLED").reduce((sum, o) => sum + o.totalXof, 0);
  const referralUrl = `${process.env.APP_URL ?? "http://localhost:3000"}/?parrain=${user?.referralCode ?? ""}`;

  return (
    <div className="container-ebat py-9">
      {params.acces === "refuse" && (
        <div className="mb-5 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
          Accès refusé : le domaine AIs 360 est réservé au fondateur. La tentative a été journalisée.
        </div>
      )}

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Espace client</p>
          <h1 className="display mt-1 text-[32px]">{principal.name}</h1>
          <p className="mt-1 text-sm muted">
            {user?.organisation?.name ?? "Compte particulier"} · <span className="badge">{principal.role}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/estimation" className="btn btn-sm"><Icon name="doc" size={14} /> Analyser un document</Link>
          <Link href="/catalogue" className="btn btn-primary btn-sm">Nouvelle commande</Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Commandes", String(orders.length), "historique complet"],
          ["Total dépensé", formatXof(totalSpent), "hors commandes annulées"],
          ["Projets chantier", String(projects.length), "métrés et documents"],
        ].map(([label, value, hint]) => (
          <div key={label} className="surface p-4">
            <p className="text-[10.5px] uppercase tracking-wider faint">{label}</p>
            <p className="kpi-value mt-1.5">{value}</p>
            <p className="text-[11px] faint">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_0.5fr]">
        <div className="surface overflow-hidden">
          <div className="border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Mes commandes</h2></div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>N°</th><th>Date</th><th>Statut</th><th>Paiement</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><Link href={`/commande/${order.id}`} className="mono hover:underline">{order.number}</Link></td>
                    <td className="text-[11.5px] faint">{order.createdAt.toLocaleDateString("fr-FR")}</td>
                    <td><span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : ""}`}>{orderStatusLabel(order.status)}</span></td>
                    <td className="text-[11.5px]">{paymentMethodLabel(order.paymentMethod)}</td>
                    <td className="text-right font-semibold">{formatXof(order.totalXof)}</td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-sm muted">Aucune commande pour le moment.</td></tr>}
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
              href={`https://wa.me/?text=${encodeURIComponent(`Rejoignez E-Bâtisseurs avec mon code ${user?.referralCode} : ${referralUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-3 w-full"
            >
              <Icon name="whatsapp" size={15} /> Partager mon lien
            </a>
            <p className="mt-2 text-[11px] faint">{referrals.length} filleul(s) · {user?.referralCode}</p>
          </div>

          <div className="surface p-5">
            <h2 className="text-sm font-semibold">Mes devis</h2>
            <div className="mt-2 space-y-2">
              {quotes.map((quote) => (
                <Link key={quote.id} href={`/devis/${quote.token}`} className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-[11.5px] hover:underline" style={{ background: "var(--bg-elevated)" }}>
                  <span className="mono">{quote.number}</span>
                  <span className="font-semibold">{formatXof(quote.totalXof)}</span>
                </Link>
              ))}
              {quotes.length === 0 && <p className="text-xs muted">Aucun devis.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Projets chantier</h2>
            <span className="badge">{projects.length}</span>
          </div>
          <div className="mt-3 space-y-2">
            {projects.map((project) => (
              <div key={project.id} className="rounded-lg border p-3" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-center justify-between">
                  <p className="text-[12.5px] font-semibold">{project.name}</p>
                  <span className="badge badge-accent">{projectStatusLabel(project.status)}</span>
                </div>
                <p className="mt-1 text-[11px] faint">{project.city ?? "—"} · budget {formatXof(project.budgetXof)} · {project._count.metres} métré(s)</p>
              </div>
            ))}
            {projects.length === 0 && <p className="text-xs muted">Aucun projet. Créez-en un depuis l'estimation de chantier.</p>}
          </div>
        </div>

        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Sécurité du compte</h2>
          <ul className="mt-3 space-y-2 text-[12px] muted">
            <li className="flex items-center gap-2"><Icon name="shield" size={14} style={{ color: "var(--ok)" }} /> Authentification TOTP active</li>
            <li className="flex items-center gap-2"><Icon name="lock" size={14} style={{ color: "var(--ok)" }} /> Sessions courtes, révocation serveur</li>
            <li className="flex items-center gap-2"><Icon name="check" size={14} style={{ color: "var(--ok)" }} /> Actions journalisées avec chaîne de hash</li>
          </ul>
          <p className="mt-4 text-[11px] faint">
            Les agents IA internes ne sont pas accessibles depuis cet espace. Seul le fondateur y accède, sur un domaine séparé.
          </p>
        </div>
      </div>
    </div>
  );
}
