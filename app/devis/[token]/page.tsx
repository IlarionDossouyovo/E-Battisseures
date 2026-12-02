import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getQuoteByToken } from "@/lib/quotes";
import { formatXof } from "@/lib/money";
import { Icon } from "@/components/icons";
import { CheckoutForm } from "@/components/checkout-form";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Devis" };

export default async function QuotePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const quote = await getQuoteByToken(token);
  if (!quote) notFound();

  const shareText = `Devis ${quote.number} — ${formatXof(quote.totalXof)} — E-Bâtisseurs by ELECTRON`;

  return (
    <div className="container-ebat max-w-4xl py-10">
      <div className="surface overflow-hidden">
        <div className="border-b p-6 sm:p-8" style={{ background: "var(--bg-elevated)" }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Devis</p>
              <h1 className="display mt-1 text-[30px]">{quote.number}</h1>
              <p className="mt-1 text-sm muted">
                {quote.customerName}
                {quote.city ? ` · ${quote.city}` : ""}
              </p>
            </div>
            <div className="text-right">
              <span className={`badge ${quote.status === "EXPIRED" ? "badge-danger" : "badge-ok"}`}>{quote.status === "EXPIRED" ? "Expiré" : "Valable 14 jours"}</span>
              <p className="mt-2 text-[11px] faint">Émis le {quote.createdAt.toLocaleDateString("fr-FR")}</p>
              <p className="text-[11px] faint">Valable jusqu'au {quote.validUntil.toLocaleDateString("fr-FR")}</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <table className="data">
            <thead>
              <tr>
                <th>Désignation</th>
                <th>Qté</th>
                <th>P.U.</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {quote.lines.map((line) => (
                <tr key={line.id}>
                  <td className="font-medium">{line.description}<div className="text-[11px] faint">Unité : {line.unit.toLowerCase()}</div></td>
                  <td>{line.quantity}</td>
                  <td>{formatXof(line.unitPriceXof)}</td>
                  <td className="text-right font-semibold">{formatXof(line.totalXof)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 ml-auto max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="muted">Sous-total HT</span><span>{formatXof(quote.subtotalXof)}</span></div>
            <div className="flex justify-between"><span className="muted">TVA</span><span>{formatXof(quote.taxXof)}</span></div>
            <div className="divider my-2" />
            <div className="flex justify-between text-base font-semibold"><span>Total TTC</span><span style={{ color: "var(--accent-strong)" }}>{formatXof(quote.totalXof)}</span></div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 no-print">
            <a
              href={`https://wa.me/${(quote.customerPhone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(`${shareText} ${env.appUrl}/devis/${quote.token}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              <Icon name="whatsapp" size={16} /> Partager sur WhatsApp
            </a>
            <Link href="/catalogue" className="btn btn-ghost">Continuer mes achats</Link>
          </div>
        </div>
      </div>

      {quote.status !== "EXPIRED" && (
        <div className="surface mt-5 p-6">
          <h2 className="text-sm font-semibold">Commander ce devis</h2>
          <p className="mb-4 mt-1 text-xs muted">Les prix du devis sont revérifiés côté serveur au moment de la commande.</p>
          <CheckoutForm
            items={quote.lines.filter((l) => l.productId).map((l) => ({ productId: l.productId!, quantity: l.quantity }))}
            quoteToken={quote.token}
            defaultName={quote.customerName}
            defaultPhone={quote.customerPhone ?? ""}
            submitLabel="Convertir en commande"
          />
        </div>
      )}
    </div>
  );
}
