import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { formatXof } from "@/lib/money";
import { invoiceStatusLabel, paymentMethodLabel, paymentStatusLabel } from "@/lib/labels";
import { InvoiceStatusForm } from "@/components/dashboard/invoice-status-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Finance", robots: { index: false, follow: false } };

export default async function FinancePage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/finance");
  if (!can(principal.role, "erp:read")) redirect("/espace");

  const [invoices, payments] = await Promise.all([
    db.invoice.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { order: { select: { number: true, id: true } } } }),
    db.payment.findMany({ orderBy: { createdAt: "desc" }, take: 60, include: { order: { select: { number: true, id: true } } } }),
  ]);

  const totalInvoiced = invoices.filter((invoice) => invoice.status !== "VOID").reduce((sum, invoice) => sum + invoice.totalXof, 0);
  const totalPaid = invoices.filter((invoice) => invoice.status === "PAID").reduce((sum, invoice) => sum + invoice.totalXof, 0);
  const totalOpen = invoices.filter((invoice) => !["PAID", "VOID"].includes(invoice.status)).reduce((sum, invoice) => sum + invoice.totalXof, 0);
  const manage = ["FOUNDER", "ADMIN", "MANAGER", "ACCOUNTANT"].includes(principal.role);

  return (
    <div className="container-ebat py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Comptabilité</p>
          <h1 className="display mt-1 text-[30px]">Finance</h1>
          <p className="mt-1 text-sm muted">Factures, encaissements et paiements Mobile Money</p>
        </div>
        <Link href="/espace/operations" className="btn btn-sm">Opérations</Link>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Facturé</p><p className="kpi-value mt-1.5">{formatXof(totalInvoiced)}</p><p className="text-[11px] faint">hors factures annulées</p></div>
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Encaissé</p><p className="kpi-value mt-1.5">{formatXof(totalPaid)}</p><p className="text-[11px] faint">factures payées</p></div>
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Reste à encaisser</p><p className="kpi-value mt-1.5">{formatXof(totalOpen)}</p><p className="text-[11px] faint">factures ouvertes</p></div>
      </div>

      <div className="surface overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Factures</h2><span className="badge">{invoices.length}</span></div>
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>N°</th><th>Commande</th><th>Échéance</th><th>Statut</th><th className="text-right">Total</th>{manage && <th />}</tr></thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="mono">{invoice.number}</td>
                  <td>{invoice.order ? <Link href={`/commande/${invoice.order.id}`} className="mono hover:underline">{invoice.order.number}</Link> : "—"}</td>
                  <td className="text-[11.5px] faint">{invoice.dueDate.toLocaleDateString("fr-FR")}</td>
                  <td><span className={`badge ${invoice.status === "PAID" ? "badge-ok" : invoice.status === "VOID" ? "badge-danger" : "badge-warn"}`}>{invoiceStatusLabel(invoice.status)}</span></td>
                  <td className="text-right font-semibold">{formatXof(invoice.totalXof)}</td>
                  {manage && <td><InvoiceStatusForm invoiceId={invoice.id} status={invoice.status} /></td>}
                </tr>
              ))}
              {invoices.length === 0 && <tr><td colSpan={manage ? 6 : 5} className="py-10 text-center text-sm muted">Aucune facture.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="surface mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Paiements</h2><span className="badge">{payments.length}</span></div>
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>Commande</th><th>Fournisseur</th><th>Méthode</th><th>Référence</th><th>Statut</th><th className="text-right">Montant</th></tr></thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td><Link href={`/commande/${payment.order.id}`} className="mono hover:underline">{payment.order.number}</Link></td>
                  <td className="text-[11.5px]">{payment.provider}</td>
                  <td className="text-[11.5px]">{paymentMethodLabel(payment.method)}</td>
                  <td className="max-w-48 truncate text-[11px] faint">{payment.providerRef ?? payment.idempotencyKey}</td>
                  <td><span className={`badge ${payment.status === "PAID" ? "badge-ok" : payment.status === "FAILED" ? "badge-danger" : "badge-warn"}`}>{paymentStatusLabel(payment.status)}</span></td>
                  <td className="text-right font-semibold">{formatXof(payment.amountXof)}</td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-sm muted">Aucun paiement.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
