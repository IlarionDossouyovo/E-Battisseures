import Link from "next/link";
import { deliveryStatusLabel, paymentMethodLabel, paymentStatusLabel } from "@/lib/labels";
import { unitLabel } from "@/lib/units";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getPrincipal } from "@/lib/auth-context";
import { isStaffRole } from "@/lib/dashboard";
import { formatXof } from "@/lib/money";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Suivi de commande" };

const STEPS = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"] as const;
const LABELS: Record<string, string> = {
  PENDING: "En attente de paiement",
  CONFIRMED: "Paiement confirmé",
  PREPARING: "En préparation",
  SHIPPED: "En livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
  REFUNDED: "Remboursée",
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { lines: true, payments: true, invoices: true, delivery: true, warehouse: true },
  });
  if (!order) notFound();

  const principal = await getPrincipal();
  if (order.userId && principal?.id !== order.userId && !isStaffRole(principal?.role ?? "CLIENT_PARTICULIER")) notFound();

  const activeIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const pendingPayment = order.payments.find((p) => p.status === "PENDING");

  return (
    <div className="container-ebat max-w-4xl py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Suivi de commande</p>
          <h1 className="display mt-1 text-[32px]">{order.number}</h1>
          <p className="mt-1 text-sm muted">Passée le {order.createdAt.toLocaleString("fr-FR")} · {order.deliveryCity}</p>
        </div>
        <span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : "badge-accent"}`}>
          {LABELS[order.status] ?? order.status}
        </span>
      </div>

      <div className="surface p-5">
        <div className="flex flex-wrap items-center gap-2">
          {STEPS.map((step, index) => (
            <div key={step} className="flex flex-1 items-center gap-2">
              <div className="flex flex-col items-center gap-1.5" style={{ minWidth: 92 }}>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    background: index <= activeIndex ? "var(--accent)" : "var(--surface-2)",
                    color: index <= activeIndex ? "var(--accent-contrast)" : "var(--text-faint)",
                  }}
                >
                  {index < activeIndex ? <Icon name="check" size={14} /> : index + 1}
                </span>
                <span className="text-center text-[10px] leading-tight" style={{ color: index <= activeIndex ? "var(--text)" : "var(--text-faint)" }}>
                  {LABELS[step]}
                </span>
              </div>
              {index < STEPS.length - 1 && <div className="mb-4 h-0.5 flex-1" style={{ background: index < activeIndex ? "var(--accent)" : "var(--border)" }} />}
            </div>
          ))}
        </div>
      </div>

      {order.status === "PENDING" && (
        <div className="surface mt-4 flex flex-wrap items-center justify-between gap-3 p-5" style={{ borderColor: "var(--accent)" }}>
          <div>
            <p className="text-sm font-semibold">Paiement en attente</p>
            <p className="text-xs muted">
              {pendingPayment ? `Référence ${pendingPayment.providerRef} · ${formatXof(pendingPayment.amountXof)}` : "Aucun paiement initié."}
            </p>
          </div>
          {pendingPayment && (
            <Link
              href={`/paiement/simulateur?order=${order.id}&ref=${encodeURIComponent(pendingPayment.idempotencyKey)}&amount=${pendingPayment.amountXof}`}
              className="btn btn-primary"
            >
              Payer maintenant <Icon name="arrow" size={15} />
            </Link>
          )}
        </div>
      )}

      <div className="surface mt-4 overflow-hidden">
        <div className="border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Articles</h2></div>
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>Désignation</th><th>Qté</th><th>P.U.</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {order.lines.map((line) => (
                <tr key={line.id}>
                  <td className="font-medium">{line.description}</td>
                  <td>{line.quantity} {unitLabel(line.unit)}</td>
                  <td>{formatXof(line.unitPriceXof)}</td>
                  <td className="text-right font-semibold">{formatXof(line.totalXof)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ml-auto max-w-xs space-y-1.5 border-t p-5 text-sm">
          <div className="flex justify-between"><span className="muted">Sous-total HT</span><span>{formatXof(order.subtotalXof)}</span></div>
          <div className="flex justify-between"><span className="muted">TVA</span><span>{formatXof(order.taxXof)}</span></div>
          <div className="flex justify-between"><span className="muted">Livraison</span><span>{order.deliveryXof ? formatXof(order.deliveryXof) : "Offerte"}</span></div>
          <div className="divider my-2" />
          <div className="flex justify-between text-base font-semibold"><span>Total TTC</span><span style={{ color: "var(--accent-strong)" }}>{formatXof(order.totalXof)}</span></div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Livraison</h2>
          <p className="mt-2 text-[12.5px] muted">{order.deliveryAddress}</p>
          <p className="text-[12.5px] muted">{order.deliveryCity}</p>
          <p className="mt-2 text-[11px] faint">Dépôt : {order.warehouse?.name ?? "à affecter"}</p>
          {order.delivery && (
            <p className="mt-2 text-[11px] faint">
              Statut logistique : {deliveryStatusLabel(order.delivery.status)}
              {order.delivery.scheduledAt ? ` · prévue le ${order.delivery.scheduledAt.toLocaleDateString("fr-FR")}` : ""}
            </p>
          )}
        </div>
        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Paiement & facture</h2>
          <p className="mt-2 text-[12.5px] muted">Méthode : {paymentMethodLabel(order.paymentMethod)}</p>
          {order.invoices.map((invoice) => (
            <p key={invoice.id} className="mt-1 text-[11px] faint">Facture {invoice.number} · {paymentStatusLabel(invoice.status)} · {formatXof(invoice.totalXof)}</p>
          ))}
          {order.payments.map((payment) => (
            <p key={payment.id} className="mt-1 text-[11px] faint">Paiement {payment.provider} · {paymentStatusLabel(payment.status)}</p>
          ))}
          <p className="mt-3 text-[11px] faint">
            {order.customerEmail
              ? `Un reçu a été envoyé à ${order.customerEmail}.`
              : "Aucun e-mail renseigné : conservez cette page comme reçu."}
          </p>
        </div>
      </div>
    </div>
  );
}
