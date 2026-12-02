"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { useCart } from "./cart-provider";
import { formatXof } from "@/lib/money";

type CheckoutItem = { productId: string; quantity: number };

export function CheckoutForm({
  items,
  quoteToken,
  defaultName = "",
  defaultPhone = "",
  defaultEmail = "",
  deliveryCity: controlledCity,
  onDeliveryCityChange,
  submitLabel = "Confirmer la commande",
}: {
  items: CheckoutItem[];
  quoteToken?: string;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
  deliveryCity?: string;
  onDeliveryCityChange?: (city: string) => void;
  submitLabel?: string;
}) {
  const { clear } = useCart();
  const [form, setForm] = useState({
    customerName: defaultName,
    customerPhone: defaultPhone,
    customerEmail: defaultEmail,
    deliveryAddress: "",
    deliveryCity: controlledCity ?? "Cotonou",
    paymentMethod: "MOBILE_MONEY",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, customerEmail: form.customerEmail.trim() || undefined, items, quoteToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Commande impossible");
      clear();
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      else window.location.href = `/commande/${data.orderId}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="customerName">Nom complet</label>
          <input id="customerName" className="input" required minLength={2} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Ex. Sylvain Dossou" />
        </div>
        <div>
          <label className="label" htmlFor="customerPhone">Téléphone</label>
          <input id="customerPhone" className="input" required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} placeholder="+229 97 00 00 00" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="customerEmail">E-mail (optionnel, pour la confirmation)</label>
        <input id="customerEmail" type="email" className="input" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} placeholder="vous@exemple.bj" />
      </div>
      <div>
        <label className="label" htmlFor="deliveryAddress">Adresse de livraison (chantier)</label>
        <input id="deliveryAddress" className="input" required minLength={5} value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} placeholder="Quartier, rue, repère" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="deliveryCity">Ville</label>
          <select
            id="deliveryCity"
            className="input"
            value={form.deliveryCity}
            onChange={(e) => {
              setForm({ ...form, deliveryCity: e.target.value });
              onDeliveryCityChange?.(e.target.value);
            }}
          >
            {["Cotonou", "Abomey-Calavi", "Porto-Novo", "Sèmè-Podji", "Ouidah", "Parakou", "Bohicon", "Autre"].map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="paymentMethod">Paiement</label>
          <select id="paymentMethod" className="input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
            <option value="MOBILE_MONEY">Mobile Money</option>
            <option value="CARD">Carte bancaire</option>
            <option value="BANK_TRANSFER">Virement</option>
            <option value="CASH_ON_DELIVERY">Paiement à la livraison</option>
            <option value="INSTALLMENT">Paiement échelonné</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="notes">Note pour le livreur (optionnel)</label>
        <textarea id="notes" className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Horaires, contact sur place…" />
      </div>

      {error && (
        <div className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
          {error}
        </div>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={loading || items.length === 0}>
        {loading ? "Traitement…" : submitLabel}
        {!loading && <Icon name="arrow" size={16} />}
      </button>
      <p className="text-center text-[11px] faint">
        Prix et stock vérifiés côté serveur. Aucun débit avant confirmation du prestataire de paiement.
      </p>
    </form>
  );
}

export function OrderSummary({ subtotalXof, deliveryXof }: { subtotalXof: number; deliveryXof?: number }) {
  const taxXof = Math.round(subtotalXof * 0.18);
  const total = subtotalXof + taxXof + (deliveryXof ?? 0);
  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between"><span className="muted">Sous-total HT</span><span>{formatXof(subtotalXof)}</span></div>
      <div className="flex justify-between"><span className="muted">TVA (18 %)</span><span>{formatXof(taxXof)}</span></div>
      <div className="flex justify-between">
        <span className="muted">Livraison</span>
        <span>{deliveryXof === undefined ? "Calculée à la commande" : deliveryXof ? formatXof(deliveryXof) : "Offerte"}</span>
      </div>
      <div className="divider my-2" />
      <div className="flex justify-between text-base font-semibold"><span>Total TTC</span><span style={{ color: "var(--accent-strong)" }}>{formatXof(total)}</span></div>
    </div>
  );
}
