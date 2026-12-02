import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

const CITIES: Record<string, { name: string; depot: string; delay: string; zones: string[] }> = {
  cotonou: { name: "Cotonou", depot: "Dépôt Akpakpa", delay: "24 h", zones: ["Fidjrossè", "Akpakpa", "Cadjèhoun", "Gbégamey", "Sainte-Rita"] },
  "abomey-calavi": { name: "Abomey-Calavi", depot: "Dépôt Zogbadjè", delay: "24-48 h", zones: ["Zogbadjè", "Godomey", "Calavi centre", "Akassato"] },
  "porto-novo": { name: "Porto-Novo", depot: "Dépôt Sakété", delay: "48 h", zones: ["Djègan-Kpèvi", "Ouando", "Tokpota", "Sèmè"] },
  "seme-podji": { name: "Sèmè-Podji", depot: "Dépôt Cotonou", delay: "24-48 h", zones: ["Sèmè", "Ekpè", "Agblangandan"] },
};

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const info = CITIES[city];
  if (!info) return { title: "Ville non couverte" };
  return {
    title: `Matériaux de construction à ${info.name} — livraison chantier`,
    description: `Ciment, fer à béton, carrelage, outillage livrés à ${info.name} depuis ${info.depot}. Prix FCFA et paiement Mobile Money.`,
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const info = CITIES[city];

  const products = await db.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: { category: true, stocks: true },
    take: 8,
    orderBy: { basePriceXof: "asc" },
  });

  if (!info) {
    return (
      <div className="container-ebat py-16 text-center">
        <h1 className="display text-[30px]">Livraison bientôt disponible</h1>
        <p className="mt-2 text-sm muted">Nous couvrons Cotonou, Abomey-Calavi, Porto-Novo et Sèmè-Podji.</p>
        <Link href="/catalogue" className="btn btn-primary mt-5">Voir le catalogue</Link>
      </div>
    );
  }

  return (
    <div className="container-ebat py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Livraison locale</p>
          <h1 className="display mt-1 text-[36px]">Matériaux à {info.name}</h1>
          <p className="mt-2 max-w-2xl text-sm muted">
            Livraison depuis {info.depot} en {info.delay}. Paiement Mobile Money, carte ou à la livraison.
            Preuve photo et signature à chaque réception.
          </p>
        </div>
        <Link href="/catalogue" className="btn btn-primary">Commander maintenant</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface p-5">
          <Icon name="truck" size={18} style={{ color: "var(--accent)" }} />
          <p className="mt-2 text-sm font-semibold">Délai {info.delay}</p>
          <p className="text-[11.5px] muted">Tournées quotidiennes vers {info.zones.slice(0, 2).join(" et ")}.</p>
        </div>
        <div className="surface p-5">
          <Icon name="pin" size={18} style={{ color: "var(--accent)" }} />
          <p className="mt-2 text-sm font-semibold">Zones desservies</p>
          <p className="text-[11.5px] muted">{info.zones.join(" · ")}</p>
        </div>
        <div className="surface p-5">
          <Icon name="shield" size={18} style={{ color: "var(--accent)" }} />
          <p className="mt-2 text-sm font-semibold">Livraison offerte</p>
          <p className="text-[11.5px] muted">Dès 500 000 FCFA de marchandises.</p>
        </div>
      </div>

      <h2 className="display mb-4 mt-10 text-[24px]">Produits populaires</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
