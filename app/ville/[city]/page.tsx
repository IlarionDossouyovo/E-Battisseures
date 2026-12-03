import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

type CityInfo = { name: string; depot: string; delay: string; zones: string[]; covered?: boolean };

const CITIES: Record<string, CityInfo> = {
  cotonou: { name: "Cotonou", depot: "Dépôt Akpakpa", delay: "24 h", zones: ["Fidjrossè", "Akpakpa", "Cadjèhoun", "Gbégamey", "Sainte-Rita"], covered: true },
  "abomey-calavi": { name: "Abomey-Calavi", depot: "Dépôt Zogbadjè", delay: "24-48 h", zones: ["Zogbadjè", "Godomey", "Calavi centre", "Akassato"], covered: true },
  "porto-novo": { name: "Porto-Novo", depot: "Dépôt Sakété", delay: "48 h", zones: ["Djègan-Kpèvi", "Ouando", "Tokpota", "Sèmè"], covered: true },
  "seme-podji": { name: "Sèmè-Podji", depot: "Dépôt Cotonou", delay: "24-48 h", zones: ["Sèmè", "Ekpè", "Agblangandan"], covered: true },
  ouidah: { name: "Ouidah", depot: "Dépôt Ouidah", delay: "48 h", zones: ["Centre", "Pahou", "Kpomassè"], covered: true },
  bohicon: { name: "Bohicon", depot: "Dépôt Bohicon", delay: "48-72 h", zones: ["Centre", "Agongointo", "Zakpota"] },
  abomey: { name: "Abomey", depot: "Dépôt Bohicon", delay: "48-72 h", zones: ["Centre", "Djègbé", "Houndjro"] },
  parakou: { name: "Parakou", depot: "Dépôt Parakou", delay: "72 h", zones: ["Centre", "Titirou", "Zongo"] },
  natitingou: { name: "Natitingou", depot: "Dépôt Natitingou", delay: "72-96 h", zones: ["Centre", "Perma", "Kouandé"] },
  djougou: { name: "Djougou", depot: "Dépôt Djougou", delay: "72-96 h", zones: ["Centre", "Bariénou", "Kolokondé"] },
  kandi: { name: "Kandi", depot: "Dépôt Parakou", delay: "96 h", zones: ["Centre", "Gogounou", "Banikoara"] },
  lokossa: { name: "Lokossa", depot: "Dépôt Lokossa", delay: "72 h", zones: ["Centre", "Athimè", "Houédomè"] },
  save: { name: "Savè", depot: "Dépôt Bohicon", delay: "72 h", zones: ["Centre", "Ouèssè", "Kilibo"] },
  banikoara: { name: "Banikoara", depot: "Dépôt Parakou", delay: "96 h", zones: ["Centre", "Founougo", "Somperou"] },
};

function cityInfo(slug: string): CityInfo {
  const known = CITIES[slug];
  if (known) return known;
  const name = slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return { name, depot: "Dépôt Cotonou", delay: "sur étude", zones: ["Centre-ville", "Périphérie"], covered: false };
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const info = cityInfo(city);
  return {
    title: `Matériaux de construction à ${info.name} — livraison chantier`,
    description: `Ciment, fer à béton, carrelage, outillage livrés à ${info.name} depuis ${info.depot}. Prix FCFA et paiement Mobile Money.`,
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const info = cityInfo(city);

  const products = await db.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: { category: true, stocks: true },
    take: 8,
    orderBy: { basePriceXof: "asc" },
  });

  return (
    <div className="container-ebat py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Livraison locale</p>
          <h1 className="display mt-1 text-[36px]">Matériaux à {info.name}</h1>
          <p className="mt-2 max-w-2xl text-sm muted">
            Livraison depuis {info.depot} en {info.delay}. Paiement Mobile Money, carte ou à la livraison.
            Preuve photo et signature à chaque réception.
            {!info.covered && " Pour cette ville, la livraison est confirmée après étude du volume et de l'adresse."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/catalogue" className="btn btn-primary">Commander maintenant</Link>
          <a href={`https://wa.me/${env.whatsappNumber}?text=${encodeURIComponent(`Bonjour, je souhaite livrer à ${info.name}.`)}`} target="_blank" rel="noopener noreferrer" className="btn">
            <Icon name="whatsapp" size={15} /> Vérifier la livraison
          </a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface p-5">
          <Icon name="truck" size={18} style={{ color: "var(--accent)" }} />
          <p className="mt-2 text-sm font-semibold">{info.covered ? `Délai ${info.delay}` : "Délai sur étude"}</p>
          <p className="text-[11.5px] muted">{info.covered ? "Tournées quotidiennes" : "Tournées planifiées"} vers {info.zones.slice(0, 2).join(" et ")}.</p>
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
