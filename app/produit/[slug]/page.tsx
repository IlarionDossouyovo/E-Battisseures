import Link from "next/link";
import { unitLabel } from "@/lib/units";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, searchProducts } from "@/lib/catalog";
import { ProductBuyBox } from "@/components/product-buy-box";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";
import { formatXof } from "@/lib/money";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable" };
  return {
    title: `${product.name} — ${formatXof(product.basePriceXof)}`,
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description.slice(0, 160) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.isActive) notFound();

  const related = await searchProducts({ category: product.category.slug, perPage: 5 });
  const stockByWarehouse = product.stocks.map((s) => ({ ...s, available: Math.max(0, s.quantity - s.reserved) }));
  const totalAvailable = stockByWarehouse.reduce((sum, s) => sum + s.available, 0);
  const rating = product.reviews.length
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : null;
  const shareText = `${product.name} — ${formatXof(product.basePriceXof)} chez E-Bâtisseurs by ELECTRON`;

  return (
    <div className="container-ebat py-8">
      <nav className="mb-5 flex items-center gap-2 text-xs faint">
        <Link href="/" className="hover:underline">Accueil</Link>
        <span>/</span>
        <Link href="/catalogue" className="hover:underline">Catalogue</Link>
        <span>/</span>
        <Link href={`/catalogue?categorie=${product.category.slug}`} className="hover:underline">{product.category.name}</Link>
        {product.subcategory && (
          <>
            <span>/</span>
            <Link href={`/catalogue?categorie=${product.category.slug}&sous-categorie=${product.subcategory.slug}`} className="hover:underline">
              {product.subcategory.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div
            className="product-art aspect-[4/3] w-full rounded-2xl border"
            style={{
              background: `linear-gradient(145deg, hsl(${product.imageHue} 38% 26%) 0%, hsl(${(product.imageHue + 26) % 360} 42% 14%) 100%)`,
            }}
          >
            <span className="display text-[90px]" style={{ color: "rgba(255,255,255,.92)", textShadow: "0 12px 40px rgba(0,0,0,.4)" }}>
              {product.name.slice(0, 1)}
            </span>
            <span className="absolute bottom-4 left-4 rounded-full px-3 py-1 text-[11px] font-semibold" style={{ background: "rgba(0,0,0,.4)", color: "#fff", backdropFilter: "blur(6px)" }}>
              {product.brand ?? "Sélection ELECTRON"} · {product.sku}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["truck", "Livraison chantier", "24-72 h selon dépôt"],
              ["shield", "Paiement sécurisé", "Mobile Money · carte"],
              ["doc", "Facture & TVA", "Multi-devises"],
            ].map(([icon, title, subtitle]) => (
              <div key={title} className="rounded-xl border p-3" style={{ background: "var(--surface)" }}>
                <Icon name={icon} size={16} style={{ color: "var(--accent)" }} />
                <p className="mt-1.5 text-[12px] font-semibold">{title}</p>
                <p className="text-[10.5px] faint">{subtitle}</p>
              </div>
            ))}
          </div>

          <div className="surface mt-5 p-5">
            <h2 className="text-sm font-semibold">Description</h2>
            <p className="mt-2 text-sm leading-relaxed muted">{product.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Object.entries((product.specs ?? {}) as Record<string, string>).map(([key, value]) => (
                <div key={key} className="rounded-lg border p-2.5" style={{ background: "var(--bg-elevated)" }}>
                  <p className="text-[10px] uppercase tracking-wider faint">{key}</p>
                  <p className="text-[12px] font-medium">{key.toLowerCase().includes("conditionnement") ? unitLabel(product.unit) : String(value)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface mt-5 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Disponibilité par dépôt</h2>
              <span className={`badge ${totalAvailable > 0 ? "badge-ok" : "badge-warn"}`}>{totalAvailable > 0 ? "En stock" : "Sur commande"}</span>
            </div>
            <div className="mt-3 space-y-2">
              {stockByWarehouse.map((stock) => (
                <div key={stock.id} className="flex items-center justify-between rounded-lg border px-3 py-2.5" style={{ background: "var(--bg-elevated)" }}>
                  <div>
                    <p className="text-[12.5px] font-medium">{stock.warehouse.name}</p>
                    <p className="text-[10.5px] faint">{stock.warehouse.city}</p>
                  </div>
                  <span className={`badge ${stock.available > 20 ? "badge-ok" : stock.available > 0 ? "badge-warn" : "badge-danger"}`}>
                    {stock.available > 0 ? `${stock.available} disponibles` : "Épuisé"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {product.reviews.length > 0 && (
            <div className="surface mt-5 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Avis vérifiés</h2>
                {rating && <span className="badge badge-accent">{"★".repeat(Math.round(rating))} {rating.toFixed(1)}/5</span>}
              </div>
              <div className="mt-3 space-y-3">
                {product.reviews.map((review) => (
                  <div key={review.id} className="rounded-lg border p-3" style={{ background: "var(--bg-elevated)" }}>
                    <div className="flex items-center justify-between">
                      <p className="text-[12.5px] font-semibold">{review.user.name}</p>
                      <span className="text-[11px]" style={{ color: "var(--accent)" }}>{"★".repeat(review.rating)}</span>
                    </div>
                    {review.comment && <p className="mt-1 text-[12.5px] muted">{review.comment}</p>}
                    {review.verified && <span className="badge badge-ok mt-2">Achat vérifié</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-strong)" }}>
            {product.category.name}
          </p>
          <h1 className="display mt-2 text-[30px] leading-tight">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-xs muted">
            <span>{product.brand}</span>
            <span>·</span>
            <span>Réf. {product.sku}</span>
            <span>·</span>
            <span>{totalAvailable} en stock</span>
          </div>

          <div className="mt-5">
            <ProductBuyBox
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                unit: product.unit,
                priceXof: product.basePriceXof,
                imageHue: product.imageHue,
                brand: product.brand,
              }}
              tiers={product.priceTiers}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${env.appUrl}/produit/${product.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              <Icon name="whatsapp" size={16} /> Partager
            </a>
            <Link href="/panier" className="btn">Voir le panier <Icon name="arrow" size={15} /></Link>
          </div>

          <div className="surface mt-4 p-4 text-[11.5px] leading-relaxed muted">
            <Icon name="shield" size={14} style={{ display: "inline", marginRight: 6, color: "var(--ok)" }} />
            Prix recalculé côté serveur à la commande. Stock réservé après paiement confirmé.
            Livraison gratuite dès 500 000 FCFA de marchandises à Cotonou, Calavi et Porto-Novo.
          </div>
        </div>
      </div>

      {related.items.length > 0 && (
        <section className="mt-14">
          <h2 className="display mb-5 text-[24px]">Dans la même catégorie</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.items.filter((p) => p.id !== product.id).slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
