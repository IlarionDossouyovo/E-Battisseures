import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { can } from "@/lib/rbac";
import { getStaffDashboard, isStaffRole } from "@/lib/dashboard";
import { formatXof } from "@/lib/money";
import { deliveryStatusLabel, roleLabel } from "@/lib/labels";
import { DeliveryStatusForm } from "@/components/dashboard/delivery-status-form";
import { StockAdjustForm } from "@/components/dashboard/stock-adjust-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Opérations", robots: { index: false, follow: false } };

export default async function OperationsPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/operations");
  if (!isStaffRole(principal.role)) redirect("/espace");

  const data = await getStaffDashboard(principal.id, principal.role);
  const manageStock = ["FOUNDER", "ADMIN", "MANAGER", "WAREHOUSE"].includes(principal.role);
  const manageDeliveries = ["FOUNDER", "ADMIN", "MANAGER", "WAREHOUSE", "DRIVER"].includes(principal.role);

  return (
    <div className="container-ebat py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Logistique & stock</p>
          <h1 className="display mt-1 text-[30px]">Opérations</h1>
          <p className="mt-1 text-sm muted">{roleLabel(principal.role)} · dépôts, stocks et livraisons</p>
        </div>
        {can(principal.role, "erp:read") && <Link href="/espace/finance" className="btn btn-sm">Finance</Link>}
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Références suivies</p><p className="kpi-value mt-1.5">{data.stocks.length}</p><p className="text-[11px] faint">tous dépôts</p></div>
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Stock bas</p><p className="kpi-value mt-1.5">{data.lowStock.length}</p><p className="text-[11px] faint">sous le seuil minimum</p></div>
        <div className="surface p-4"><p className="text-[10.5px] uppercase tracking-wider faint">Livraisons actives</p><p className="kpi-value mt-1.5">{data.activeDeliveries.length}</p><p className="text-[11px] faint">planifiées ou en route</p></div>
      </div>

      {can(principal.role, "erp:read") && (
        <div className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <h2 className="text-sm font-semibold">Stocks par dépôt</h2>
            <span className="badge">{data.stocks.length} lignes</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>Produit</th><th>Dépôt</th><th>Quantité</th><th>Seuil</th><th>État</th>{manageStock && <th className="text-right">Ajuster</th>}</tr></thead>
              <tbody>
                {data.stocks.map((stock) => {
                  const low = stock.quantity <= stock.minLevel;
                  return (
                    <tr key={stock.id}>
                      <td className="max-w-64 truncate text-[11.5px] font-medium">{stock.product.name}</td>
                      <td className="text-[11.5px] faint">{stock.warehouse.name} · {stock.warehouse.city}</td>
                      <td className="font-semibold">{stock.quantity}</td>
                      <td className="text-[11.5px] faint">{stock.minLevel}</td>
                      <td><span className={`badge ${low ? "badge-warn" : "badge-ok"}`}>{low ? "Stock bas" : "Disponible"}</span></td>
                      {manageStock && <td><StockAdjustForm stockId={stock.id} quantity={stock.quantity} /></td>}
                    </tr>
                  );
                })}
                {data.stocks.length === 0 && <tr><td colSpan={manageStock ? 6 : 5} className="py-10 text-center text-sm muted">Aucun stock enregistré.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="surface mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold">Livraisons & tournées</h2>
          <span className="badge">{data.deliveries.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>Commande</th><th>Ville</th><th>Livreur</th><th>Tournée</th><th>Statut</th><th className="text-right">Montant</th>{manageDeliveries && <th />}</tr></thead>
            <tbody>
              {data.deliveries.map((delivery) => (
                <tr key={delivery.id}>
                  <td><Link href={`/commande/${delivery.order.id}`} className="mono hover:underline">{delivery.order.number}</Link></td>
                  <td className="text-[11.5px] faint">{delivery.order.deliveryCity}</td>
                  <td className="text-[11.5px]">{delivery.driver?.name ?? "à affecter"}</td>
                  <td className="text-[11.5px] faint">{delivery.route?.code ?? "—"}</td>
                  <td><span className={`badge ${delivery.status === "DELIVERED" ? "badge-ok" : delivery.status === "FAILED" ? "badge-danger" : ""}`}>{deliveryStatusLabel(delivery.status)}</span></td>
                  <td className="text-right font-semibold">{formatXof(delivery.order.totalXof)}</td>
                  {manageDeliveries && <td><DeliveryStatusForm deliveryId={delivery.id} status={delivery.status} /></td>}
                </tr>
              ))}
              {data.deliveries.length === 0 && <tr><td colSpan={manageDeliveries ? 7 : 6} className="py-10 text-center text-sm muted">Aucune livraison.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {data.purchaseOrders.length > 0 && (
        <div className="surface mt-5 overflow-hidden">
          <div className="border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Achats fournisseurs</h2></div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>N°</th><th>Fournisseur</th><th>Statut</th><th>Attendu</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {data.purchaseOrders.map((purchase) => (
                  <tr key={purchase.id}>
                    <td className="mono">{purchase.number}</td>
                    <td>{purchase.supplier.name}</td>
                    <td><span className="badge">{purchase.status}</span></td>
                    <td className="text-[11.5px] faint">{purchase.expectedAt?.toLocaleDateString("fr-FR") ?? "—"}</td>
                    <td className="text-right font-semibold">{formatXof(purchase.totalXof)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
