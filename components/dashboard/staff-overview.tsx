import Link from "next/link";
import type { Role } from "@prisma/client";
import { Icon } from "@/components/icons";
import { formatXof } from "@/lib/money";
import { deliveryStatusLabel, invoiceStatusLabel, orderStatusLabel, roleLabel } from "@/lib/labels";
import { OrderStatusForm } from "./order-status-form";
import { DeliveryStatusForm } from "./delivery-status-form";
import type { getStaffDashboard } from "@/lib/dashboard";

type Data = Awaited<ReturnType<typeof getStaffDashboard>>;

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="surface p-4">
      <p className="text-[10.5px] uppercase tracking-wider faint">{label}</p>
      <p className="kpi-value mt-1.5">{value}</p>
      <p className="text-[11px] faint">{hint}</p>
    </div>
  );
}

export function StaffOverview({ data, role, name }: { data: Data; role: Role; name: string }) {
  const manageOrders = ["FOUNDER", "ADMIN", "MANAGER", "SALES", "WAREHOUSE"].includes(role);
  const manageDeliveries = ["FOUNDER", "ADMIN", "MANAGER", "WAREHOUSE", "DRIVER"].includes(role);

  return (
    <div className="container-ebat py-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Centre de pilotage</p>
          <h1 className="display mt-1 text-[32px]">{name}</h1>
          <p className="mt-1 text-sm muted">Vue {roleLabel(role).toLowerCase()} · données temps réel</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {role === "FOUNDER" && <Link href="/tour-de-controle" className="btn btn-primary btn-sm"><Icon name="chart" size={14} /> Tour de contrôle</Link>}
          <Link href="/espace/commandes" className="btn btn-sm"><Icon name="truck" size={14} /> Commandes</Link>
          <Link href="/catalogue" className="btn btn-sm"><Icon name="box" size={14} /> Catalogue</Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Chiffre d'affaires" value={formatXof(data.revenue)} hint={`${data.orders.length} commandes récentes`} />
        <Kpi label="À traiter" value={String(data.pendingOrders.length)} hint="commandes en attente" />
        <Kpi label="Stock bas" value={String(data.lowStock.length)} hint="références sous le seuil" />
        <Kpi label="Livraisons actives" value={String(data.activeDeliveries.length)} hint={`${data.deliveries.length} livraisons suivies`} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_0.45fr]">
        <div className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5">
            <h2 className="text-sm font-semibold">Commandes récentes</h2>
            <Link href="/espace/commandes" className="text-[11.5px] font-semibold hover:underline" style={{ color: "var(--accent-strong)" }}>Tout voir</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>N°</th><th>Client</th><th>Ville</th><th>Statut</th><th className="text-right">Total</th>{manageOrders && <th />}</tr></thead>
              <tbody>
                {data.orders.slice(0, 8).map((order) => (
                  <tr key={order.id}>
                    <td><Link href={`/commande/${order.id}`} className="mono hover:underline">{order.number}</Link></td>
                    <td className="max-w-40 truncate text-[11.5px]">{order.customerName}</td>
                    <td className="text-[11.5px] faint">{order.deliveryCity}</td>
                    <td><span className={`badge ${order.status === "DELIVERED" ? "badge-ok" : order.status === "PENDING" ? "badge-warn" : ""}`}>{orderStatusLabel(order.status)}</span></td>
                    <td className="text-right font-semibold">{formatXof(order.totalXof)}</td>
                    {manageOrders && <td><OrderStatusForm orderId={order.id} status={order.status} /></td>}
                  </tr>
                ))}
                {data.orders.length === 0 && <tr><td colSpan={manageOrders ? 6 : 5} className="py-8 text-center text-sm muted">Aucune commande.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Alertes stock</h2>
              <Link href="/espace/operations" className="text-[11px] hover:underline" style={{ color: "var(--accent-strong)" }}>Détail</Link>
            </div>
            <div className="mt-3 space-y-2">
              {data.lowStock.slice(0, 5).map((stock) => (
                <div key={stock.id} className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11.5px]" style={{ background: "var(--bg-elevated)" }}>
                  <span className="truncate">{stock.product.name}</span>
                  <span className="badge badge-warn shrink-0">{stock.quantity}/{stock.minLevel}</span>
                </div>
              ))}
              {data.lowStock.length === 0 && <p className="text-xs muted">Aucune rupture signalée.</p>}
            </div>
          </div>

          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Livraisons</h2>
              <Link href="/espace/operations" className="text-[11px] hover:underline" style={{ color: "var(--accent-strong)" }}>Détail</Link>
            </div>
            <div className="mt-3 space-y-2">
              {data.deliveries.slice(0, 4).map((delivery) => (
                <div key={delivery.id} className="rounded-lg border p-2.5 text-[11.5px]" style={{ background: "var(--bg-elevated)" }}>
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/commande/${delivery.order.id}`} className="mono hover:underline">{delivery.order.number}</Link>
                    <span className="badge">{deliveryStatusLabel(delivery.status)}</span>
                  </div>
                  <p className="mt-1 faint">{delivery.order.deliveryCity} · {delivery.driver?.name ?? "livreur à affecter"}</p>
                  {manageDeliveries && <div className="mt-2"><DeliveryStatusForm deliveryId={delivery.id} status={delivery.status} /></div>}
                </div>
              ))}
              {data.deliveries.length === 0 && <p className="text-xs muted">Aucune livraison.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.invoices.length > 0 && (
          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Factures</h2>
              <span className="badge badge-warn">{formatXof(data.openInvoicesXof)} ouvert</span>
            </div>
            <div className="mt-3 space-y-2">
              {data.invoices.slice(0, 4).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11.5px]" style={{ background: "var(--bg-elevated)" }}>
                  <span className="mono truncate">{invoice.number}</span>
                  <span className="badge shrink-0">{invoiceStatusLabel(invoice.status)}</span>
                </div>
              ))}
            </div>
            <Link href="/espace/finance" className="btn btn-ghost btn-sm mt-3 w-full">Ouvrir la finance</Link>
          </div>
        )}

        {data.team.length > 0 && (
          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Équipe</h2>
              <span className="badge">{data.totalTeam} comptes</span>
            </div>
            <div className="mt-3 space-y-2">
              {data.team.map((row) => (
                <div key={row.role} className="flex items-center justify-between text-[12px]">
                  <span className="muted">{roleLabel(row.role)}</span>
                  <span className="font-semibold">{row._count._all}</span>
                </div>
              ))}
            </div>
            <Link href="/espace/equipe" className="btn btn-ghost btn-sm mt-3 w-full">Voir l&apos;équipe</Link>
          </div>
        )}

        <div className="surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Devis récents</h2>
            <Link href="/espace/devis" className="text-[11px] hover:underline" style={{ color: "var(--accent-strong)" }}>Tout voir</Link>
          </div>
          <div className="mt-3 space-y-2">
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

      {data.purchaseOrders.length > 0 && (
        <div className="surface mt-4 overflow-hidden">
          <div className="border-b px-5 py-3.5"><h2 className="text-sm font-semibold">Achats fournisseurs</h2></div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead><tr><th>N°</th><th>Fournisseur</th><th>Statut</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {data.purchaseOrders.map((purchase) => (
                  <tr key={purchase.id}>
                    <td className="mono">{purchase.number}</td>
                    <td>{purchase.supplier.name}</td>
                    <td><span className="badge">{purchase.status}</span></td>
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
