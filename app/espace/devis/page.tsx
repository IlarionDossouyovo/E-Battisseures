import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { db } from "@/lib/db";
import { isStaffRole } from "@/lib/dashboard";
import { formatXof } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Devis", robots: { index: false, follow: false } };

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Brouillon",
  SENT: "Envoyé",
  ACCEPTED: "Accepté",
  EXPIRED: "Expiré",
  CANCELLED: "Annulé",
};

export default async function QuotesDashboardPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/devis");
  const staff = isStaffRole(principal.role);

  const quotes = await db.quote.findMany({
    where: staff ? {} : { userId: principal.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { lines: true } }, user: { select: { name: true } } },
  });

  const total = quotes.reduce((sum, quote) => sum + quote.totalXof, 0);

  return (
    <div className="container-ebat py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Documents</p>
          <h1 className="display mt-1 text-[30px]">{staff ? "Tous les devis" : "Mes devis"}</h1>
          <p className="mt-1 text-sm muted">{quotes.length} devis · {formatXof(total)}</p>
        </div>
        <Link href="/panier" className="btn btn-primary btn-sm">Créer un devis</Link>
      </div>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Lignes</th><th>Validité</th><th>Statut</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td><Link href={`/devis/${quote.token}`} className="mono hover:underline">{quote.number}</Link></td>
                  <td className="text-[11.5px] faint">{quote.createdAt.toLocaleDateString("fr-FR")}</td>
                  <td className="max-w-44 truncate text-[11.5px]">{quote.customerName}{quote.user ? ` · ${quote.user.name}` : ""}</td>
                  <td className="text-[11.5px]">{quote._count.lines}</td>
                  <td className="text-[11.5px] faint">{quote.validUntil.toLocaleDateString("fr-FR")}</td>
                  <td><span className={`badge ${quote.status === "EXPIRED" ? "badge-danger" : quote.status === "ACCEPTED" ? "badge-ok" : ""}`}>{STATUS_LABEL[quote.status] ?? quote.status}</span></td>
                  <td className="text-right font-semibold">{formatXof(quote.totalXof)}</td>
                </tr>
              ))}
              {quotes.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-sm muted">Aucun devis pour le moment.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
