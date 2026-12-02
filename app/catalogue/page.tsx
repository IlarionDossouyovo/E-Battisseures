import Link from "next/link";
import type { Metadata } from "next";
import { listCategories, searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue matériaux BTP — prix FCFA",
  description: "Tous les matériaux de construction, outillage et finitions. Stock par dépôt, prix dégressifs, livraison chantier au Bénin.",
};

type SearchParams = Promise<{ q?: string; categorie?: string; "sous-categorie"?: string; tri?: string; page?: string; max?: string }>;

export default async function CataloguePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const sort = (params.tri as "pertinence" | "prix_asc" | "prix_desc" | "nouveau" | undefined) ?? "pertinence";
  const [categories, result] = await Promise.all([
    listCategories(),
    searchProducts({
      q: params.q,
      category: params.categorie,
      subcategory: params["sous-categorie"],
      sort,
      page,
      perPage: 12,
      maxPrice: params.max ? Number(params.max) : undefined,
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === params.categorie);
  const activeSubcategory = activeCategory?.children.find((c) => c.slug === params["sous-categorie"]);
  const title = activeSubcategory?.name ?? activeCategory?.name ?? "Tous les produits";
  const description =
    activeSubcategory?.description ??
    activeCategory?.description ??
    "Prix en FCFA, stock réel par dépôt, paliers dégressifs sur les gros volumes.";
  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = {
      q: params.q,
      categorie: params.categorie,
      "sous-categorie": params["sous-categorie"],
      tri: params.tri,
      ...overrides,
    };
    for (const [key, value] of Object.entries(merged)) if (value) sp.set(key, value);
    const qs = sp.toString();
    return `/catalogue${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="container-ebat py-10">
      <div className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>
          Catalogue BTP
        </p>
        <h1 className="display mt-1 text-[34px]">{title}</h1>
        <p className="mt-2 text-sm muted">{description}</p>
      </div>

      <div className="mb-6 max-w-2xl"><SearchBar initialQuery={params.q ?? ""} /></div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={buildQuery({ categorie: undefined, "sous-categorie": undefined, page: undefined })}
          className={`btn btn-sm ${!params.categorie ? "btn-primary" : ""}`}
        >
          Toutes
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={buildQuery({ categorie: category.slug, "sous-categorie": undefined, page: undefined })}
            className={`btn btn-sm ${params.categorie === category.slug ? "btn-primary" : ""}`}
          >
            {category.name}
          </Link>
        ))}
      </div>

      {activeCategory && activeCategory.children.length > 0 && (
        <div className="mb-6 rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] faint">Sous-catégories · {activeCategory.name}</p>
          <div className="flex flex-wrap gap-1.5">
            <Link
              href={buildQuery({ "sous-categorie": undefined, page: undefined })}
              className={`btn btn-sm ${!params["sous-categorie"] ? "btn-primary" : "btn-ghost"}`}
            >
              Tout {activeCategory.name}
            </Link>
            {activeCategory.children.map((child) => (
              <Link
                key={child.id}
                href={buildQuery({ "sous-categorie": child.slug, page: undefined })}
                className={`btn btn-sm ${params["sous-categorie"] === child.slug ? "btn-primary" : "btn-ghost"}`}
              >
                {child.name}
                <span className="ml-1 text-[10px] opacity-70">{child._count.subcategoryProducts}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm muted">
          <strong style={{ color: "var(--text)" }}>{result.total}</strong> produit{result.total > 1 ? "s" : ""}
          {params.q ? <> pour « {params.q} »</> : null}
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] uppercase tracking-wider faint">Trier</span>
          {[
            ["pertinence", "Pertinence"],
            ["prix_asc", "Prix ↑"],
            ["prix_desc", "Prix ↓"],
            ["nouveau", "Nouveautés"],
          ].map(([value, label]) => (
            <Link key={value} href={buildQuery({ tri: value, page: undefined })} className={`btn btn-sm ${sort === value ? "btn-primary" : "btn-ghost"}`}>
              {label}
            </Link>
          ))}
        </div>
      </div>

      {result.items.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="surface p-12 text-center">
          <Icon name="search" size={30} style={{ color: "var(--text-faint)", margin: "0 auto" }} />
          <p className="mt-3 font-semibold">Aucun produit trouvé</p>
          <p className="mt-1 text-sm muted">Essayez un autre terme ou parcourez toutes les catégories.</p>
          <Link href="/catalogue" className="btn btn-primary mt-5">Voir tout le catalogue</Link>
        </div>
      )}

      {result.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(8, result.pages) }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={buildQuery({ page: String(p) })} className={`btn btn-sm ${p === result.page ? "btn-primary" : ""}`}>
              {p}
            </Link>
          ))}
        </div>
      )}

      <div className="surface mt-10 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold">Besoin d'un devis pour un chantier complet ?</p>
          <p className="text-xs muted">Prix dégressifs, livraison planifiée, paiement échelonné.</p>
        </div>
        <Link href="/panier" className="btn btn-primary">Composer mon devis <Icon name="arrow" size={15} /></Link>
      </div>
    </div>
  );
}
