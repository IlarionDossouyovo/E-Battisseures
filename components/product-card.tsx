import Link from "next/link";
import { unitLabel } from "@/lib/units";
import { Icon } from "./icons";
import { AddToCart } from "./add-to-cart";
import { formatXof } from "@/lib/money";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  unit: string;
  basePriceXof: number;
  imageHue: number;
  category?: { name: string } | null;
  subcategory?: { name: string; slug?: string } | null;
  stocks?: Array<{ quantity: number; reserved: number }>;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const available = (product.stocks ?? []).reduce((sum, s) => sum + Math.max(0, s.quantity - s.reserved), 0);
  return (
    <article className="card group flex flex-col overflow-hidden">
      <Link href={`/produit/${product.slug}`} className="block p-3 pb-0">
        <div
          className="product-art aspect-[4/3] w-full"
          style={{
            background: `linear-gradient(145deg, hsl(${product.imageHue} 38% 26%) 0%, hsl(${(product.imageHue + 26) % 360} 42% 16%) 100%)`,
          }}
        >
          <span
            className="display select-none text-[44px] opacity-90"
            style={{ color: "rgba(255,255,255,.92)", textShadow: "0 6px 24px rgba(0,0,0,.35)" }}
          >
            {product.name.slice(0, 1)}
          </span>
          <span
            className="absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
            style={{ background: "rgba(0,0,0,.42)", color: "#fff", backdropFilter: "blur(6px)" }}
          >
            {product.subcategory?.name ?? product.category?.name ?? "BTP"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] uppercase tracking-wider" style={{ color: "var(--text-faint)" }}>
          {product.brand ?? "Sélection ELECTRON"}
        </p>
        <Link href={`/produit/${product.slug}`} className="mt-1 line-clamp-2 text-[14.5px] font-semibold leading-snug hover:underline">
          {product.name}
        </Link>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-[17px] font-semibold" style={{ color: "var(--accent-strong)" }}>
            {formatXof(product.basePriceXof)}
          </span>
          <span className="text-[11px] faint">/ {unitLabel(product.unit)}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px]">
          {available > 0 ? (
            <>
              <span className="live-dot" />
              <span className="muted">En stock ({available})</span>
            </>
          ) : (
            <span style={{ color: "var(--danger)" }}>Sur commande</span>
          )}
        </div>
        <div className="mt-auto pt-3">
          <AddToCart
            product={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              unit: product.unit,
              priceXof: product.basePriceXof,
              imageHue: product.imageHue,
              brand: product.brand,
            }}
            compact
          />
        </div>
      </div>
    </article>
  );
}
