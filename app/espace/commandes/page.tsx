import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { db } from "@/lib/db";
import { isStaffRole } from "@/lib/dashboard";
import { formatXof } from "@/lib/money";
import { orderStatusLabel, paymentMethodLabel } from "@/lib/labels";
import { OrderStatusForm } from "@/components/dashboard/order-status-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Commandes", robots: { index: false, follow: false } };

const FILTERS = [
  ["", "Toutes"],
  ["PENDING", "En attente"],
  ["CONFIRMED", "Confirmées"],
  ["PREPARING", "Préparation"],
  ["SHIPPED", "Expédiées"],
  ["DELIVERED", "Livrées"],
  ["CANCELLED", "Annulées"],
] as const;

export default async function OrdersDashboardPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/commandes");
  const params = await searchParams;
  const status = FILTERS.some(([code]) => code === params.statut) ? params.statut : undefined;
  const staff = isStaffRole(principal.role);
  const manage = ["FOUNDER", "ADMIN", "MANAGER", "SALES", "WAREHOUSE"].includes(principal.role);

  const orders = await db.order.findMany({
    where: {
      ...(staff ? (principal.role === "DRIVER" ? { delivery: { is: { driverId: principal.id } } } : {}) : { userId: principal.id }),
      ...(status ? { status: status as "PENDING" } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { lines: true, delivery: true },
  });

  const total = orders.filter((order) => !["CANCELLED"].includes(order.status)).reduce((sum, order) => sum + order.totalXof, 0);

  return (
    <div className="container-ebat py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Pilotage</p>
          <h1 className="display mt-1 text-[30px]">{staff ? "Toutes les commandes" : "Mes commandes"}</h1>
          <p className="mt-1 text-sm muted">{orders.length} commande(s) · {formatXof(total)}</p>
        </div>
        <Link href="/catalogue" className="btn btn-primary btn-sm">Nouvelle commande</Link>
      </div>

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map(([code, label]) => {
          const active = (params.statut ?? "") === code;
          return (
            <Link key={code || "all"} href={code ? `/espace/commandes?statut=${code}` : "/espace/commandes"} className={`btn btn-sm shrink-0 ${active ? "btn-primary" : "btn-ghost"}`}>
              {label}
            </Link>
          );
        })}
      </div>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Ville</th><th>Paiement</th><th>Statut</th><th className="text-right">Total</th>{manage && <th />}</tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><Link href={`/commande/${order.id}`} className="mono hover:underline">{order.number}</Link></td>
                  <td className="text-[11.5px] faint">{order.createdAt.toLocaleDateString("fr-FR")}</td>
                  <td className="max-w-44 truncate text-[11.5px]">{order.customerName}</td>
                  <td className="text-[11.5px] faint">{order.deliveryCity}</td>
                  <td className="text-[11.5px]">{paymentMethodLabel(order.paymentMethod)}</td>
                  <td><span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : ""}`}>{orderStatusLabel(order.status)}</span></td>
                  <td className="text-right font-semibold">{formatXof(order.totalXof)}</td>
                  {manage && <td><OrderStatusForm orderId={order.id} status={order.status} /></td>}
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={manage ? 8 : 7} className="py-10 text-center text-sm muted">Aucune commande dans ce filtre.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
