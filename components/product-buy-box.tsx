"use client";

import { useState } from "react";
import { unitLabel } from "@/lib/units";
import { useCart } from "./cart-provider";
import { Icon } from "./icons";
import { formatXof } from "@/lib/money";

export function ProductBuyBox({
  product,
  tiers,
}: {
  product: { productId: string; slug: string; name: string; unit: string; priceXof: number; imageHue: number; brand?: string | null };
  tiers: Array<{ minQty: number; unitPriceXof: number }>;
}) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  let unit = product.priceXof;
  for (const tier of sorted) if (quantity >= tier.minQty) unit = tier.unitPriceXof;
  const nextTier = sorted.find((t) => t.minQty > quantity);

  function handleAdd() {
    add(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="surface p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider faint">Prix unitaire</p>
          <p className="text-[28px] font-semibold leading-tight" style={{ color: "var(--accent-strong)", fontFamily: "var(--font-display)" }}>
            {formatXof(unit)}
          </p>
          <p className="text-xs faint">par {unitLabel(product.unit)} · TVA 18 % en sus</p>
        </div>
        {unit < product.priceXof && <span className="badge badge-ok">Prix dégressif appliqué</span>}
      </div>

      {sorted.length > 0 && (
        <div className="mt-4 rounded-xl border p-3" style={{ background: "var(--bg-elevated)" }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider faint">Paliers de prix</p>
          <div className="mt-2 space-y-1.5">
            {sorted.map((tier) => (
              <div key={tier.minQty} className="flex items-center justify-between text-xs">
                <span className={quantity >= tier.minQty ? "font-semibold" : "muted"}>À partir de {tier.minQty} {unitLabel(product.unit)}</span>
                <span className={quantity >= tier.minQty ? "font-semibold" : "muted"}>{formatXof(tier.unitPriceXof)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <div className="flex items-center rounded-full border" style={{ borderColor: "var(--border-strong)" }}>
          <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="btn btn-ghost !rounded-full !p-2.5" aria-label="Diminuer">
            <Icon name="minus" size={15} />
          </button>
          <input
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(100_000, Number(e.target.value) || 1)))}
            className="w-14 bg-transparent text-center text-sm font-semibold outline-none"
            inputMode="numeric"
            aria-label="Quantité"
          />
          <button type="button" onClick={() => setQuantity((q) => Math.min(100_000, q + 1))} className="btn btn-ghost !rounded-full !p-2.5" aria-label="Augmenter">
            <Icon name="plus" size={15} />
          </button>
        </div>
        <button type="button" onClick={handleAdd} className="btn btn-primary flex-1">
          <Icon name={added ? "check" : "cart"} size={16} />
          {added ? "Ajouté" : "Ajouter au panier"}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="muted">Total ligne : <strong style={{ color: "var(--text)" }}>{formatXof(unit * quantity)}</strong></span>
        {nextTier && <span className="faint">Dès {nextTier.minQty} : {formatXof(nextTier.unitPriceXof)}</span>}
      </div>
    </div>
  );
}
