"use client";

import Link from "next/link";
import { unitLabel } from "@/lib/units";
import { useState } from "react";
import { useCart } from "./cart-provider";
import { CheckoutForm, OrderSummary } from "./checkout-form";
import { Icon } from "./icons";
import { deliveryFeeXof, formatXof } from "@/lib/money";

export function CartView() {
  const { items, subtotalXof, setQuantity, remove, ready } = useCart();
  const [mode, setMode] = useState<"cart" | "quote" | "checkout">("cart");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Cotonou");

  async function createQuote(event: React.FormEvent) {
    event.preventDefault();
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          customerName: name,
          customerPhone: phone,
          customerEmail: email || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Devis impossible");
      window.location.href = data.url;
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : "Erreur inconnue");
      setQuoteLoading(false);
    }
  }

  if (!ready) {
    return <div className="surface p-10 text-center text-sm muted">Chargement du panier…</div>;
  }

  if (!items.length) {
    return (
      <div className="surface p-12 text-center">
        <Icon name="cart" size={34} style={{ color: "var(--text-faint)", margin: "0 auto" }} />
        <p className="mt-4 text-lg font-semibold">Votre panier est vide</p>
        <p className="mt-1 text-sm muted">Ajoutez des matériaux pour préparer un devis ou commander.</p>
        <Link href="/catalogue" className="btn btn-primary mt-6">Parcourir le catalogue</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.productId} className="card flex items-center gap-4 p-3.5">
            <div
              className="product-art h-16 w-20 shrink-0"
              style={{ background: `linear-gradient(145deg, hsl(${item.imageHue} 38% 26%), hsl(${(item.imageHue + 26) % 360} 42% 15%))` }}
            >
              <span className="display text-xl" style={{ color: "rgba(255,255,255,.9)" }}>{item.name.slice(0, 1)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/produit/${item.slug}`} className="line-clamp-1 text-sm font-semibold hover:underline">{item.name}</Link>
              <p className="text-[11px] faint">{formatXof(item.priceXof)} / {unitLabel(item.unit)}</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center rounded-full border" style={{ borderColor: "var(--border)" }}>
                  <button type="button" onClick={() => setQuantity(item.productId, item.quantity - 1)} className="btn btn-ghost !rounded-full !p-1.5" aria-label="Diminuer"><Icon name="minus" size={13} /></button>
                  <input
                    value={item.quantity}
                    onChange={(e) => setQuantity(item.productId, Number(e.target.value) || 0)}
                    className="w-11 bg-transparent text-center text-xs font-semibold outline-none"
                    inputMode="numeric"
                    aria-label="Quantité"
                  />
                  <button type="button" onClick={() => setQuantity(item.productId, item.quantity + 1)} className="btn btn-ghost !rounded-full !p-1.5" aria-label="Augmenter"><Icon name="plus" size={13} /></button>
                </div>
                <button type="button" onClick={() => remove(item.productId)} className="text-[11px] hover:underline" style={{ color: "var(--danger)" }}>
                  Retirer
                </button>
              </div>
            </div>
            <p className="text-sm font-semibold">{formatXof(item.priceXof * item.quantity)}</p>
          </div>
        ))}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Récapitulatif</h2>
          <div className="mt-4"><OrderSummary subtotalXof={subtotalXof} deliveryXof={mode === "checkout" ? deliveryFeeXof(city, subtotalXof) : undefined} /></div>

          {mode === "cart" && (
            <div className="mt-5 space-y-2">
              <button type="button" onClick={() => setMode("checkout")} className="btn btn-primary w-full">
                Commander <Icon name="arrow" size={15} />
              </button>
              <button type="button" onClick={() => setMode("quote")} className="btn w-full">
                <Icon name="doc" size={15} /> Demander un devis
              </button>
            </div>
          )}

          {mode === "quote" && (
            <form onSubmit={createQuote} className="mt-5 space-y-3">
              <div>
                <label className="label" htmlFor="quote-name">Nom</label>
                <input id="quote-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom ou entreprise" />
              </div>
              <div>
                <label className="label" htmlFor="quote-phone">Téléphone</label>
                <input id="quote-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229…" />
              </div>
              <div>
                <label className="label" htmlFor="quote-email">E-mail (optionnel)</label>
                <input id="quote-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.bj" />
              </div>
              {quoteError && <p className="text-xs" style={{ color: "var(--danger)" }}>{quoteError}</p>}
              <button type="submit" className="btn btn-primary w-full" disabled={quoteLoading}>
                {quoteLoading ? "Génération…" : "Générer le devis"}
              </button>
              <button type="button" onClick={() => setMode("cart")} className="btn btn-ghost w-full">Retour</button>
            </form>
          )}

          {mode === "checkout" && (
            <div className="mt-5">
              <CheckoutForm
                items={items.map((i) => ({ productId: i.productId, quantity: i.quantity }))}
                defaultEmail={email}
                deliveryCity={city}
                onDeliveryCityChange={setCity}
              />
              <button type="button" onClick={() => setMode("cart")} className="btn btn-ghost mt-2 w-full">Retour au panier</button>
            </div>
          )}
        </div>

        <div className="surface mt-3 p-4 text-[11.5px] leading-relaxed muted">
          <Icon name="lock" size={13} style={{ display: "inline", marginRight: 6, color: "var(--ok)" }} />
          Vos données sont utilisées uniquement pour traiter la commande. Aucun prix client n'est accepté :
          le total est recalculé côté serveur.
        </div>
      </div>
    </div>
  );
}
