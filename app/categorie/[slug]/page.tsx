import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) return { title: "Catégorie introuvable" };
  return {
    title: `${category.name} au Bénin — prix FCFA`,
    description: category.seoDescription ?? `Achetez ${category.name.toLowerCase()} au meilleur prix au Bénin.`,
    alternates: { canonical: `${env.appUrl}/categorie/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await db.category.findUnique({
    where: { slug },
    include: { children: { orderBy: { position: "asc" }, include: { _count: { select: { subcategoryProducts: true } } } } },
  });
  if (!category) notFound();

  const result = await searchProducts({ category: slug, perPage: 24 });
  const cities = ["Cotonou", "Abomey-Calavi", "Porto-Novo", "Sèmè-Podji"];

  return (
    <div className="container-ebat py-10">
      <nav className="mb-4 flex items-center gap-2 text-xs faint">
        <Link href="/" className="hover:underline">Accueil</Link><span>/</span>
        <Link href="/catalogue" className="hover:underline">Catalogue</Link><span>/</span>
        <span>{category.name}</span>
      </nav>

      <div className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Catégorie</p>
        <h1 className="display mt-1 text-[36px]">{category.name} au Bénin</h1>
        <p className="mt-2 max-w-2xl text-sm muted">
          {category.description} Livraison sur chantier à {cities.slice(0, 3).join(", ")} et dans tout le Bénin.
          Prix en FCFA, paliers dégressifs et stock par dépôt.
        </p>
      </div>

      {category.children.length > 0 && (
        <div className="mb-6 rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] faint">Sous-catégories</p>
          <div className="flex flex-wrap gap-1.5">
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/catalogue?categorie=${category.slug}&sous-categorie=${child.slug}`}
                className="btn btn-sm btn-ghost"
              >
                {child.name}
                <span className="ml-1 text-[10px] opacity-70">{child._count.subcategoryProducts}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {cities.map((city) => (
          <Link key={city} href={`/ville/${city.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`} className="btn btn-sm">
            <Icon name="pin" size={13} /> {city}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {result.items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {result.items.length === 0 && (
        <div className="surface p-10 text-center text-sm muted">Aucun produit dans cette catégorie pour le moment.</div>
      )}

      <div className="surface mt-8 p-5 text-[12.5px] leading-relaxed muted">
        <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Conseils d'achat — {category.name}</h2>
        <p className="mt-2">
          Comparez les conditionnements (sac, mètre, unité) avant de commander. Pour les gros volumes, vérifiez le
          palier de prix dégressif affiché sur chaque fiche produit. Le stock est indicatif et réservé à la confirmation
          du paiement. En cas de doute sur les quantités, utilisez notre estimation de chantier ou demandez un devis.
        </p>
      </div>
    </div>
  );
}
