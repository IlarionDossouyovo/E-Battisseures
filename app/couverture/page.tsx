import Link from "next/link";
import type { Metadata } from "next";
import { BrandMark } from "@/components/brand-logo";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Couverture",
  description:
    "E-Bâtisseurs by ELECTRON : matériaux BTP, outillage et finitions au Bénin. Catalogue, livraison sur chantier, prix FCFA et cerveau AIs 360 réservé au fondateur.",
};

const STATS = [
  ["11", "agents AIs 360"],
  ["24-72 h", "livraison chantier"],
  ["FCFA", "prix transparents"],
  ["4 villes", "Cotonou · Calavi · Porto-Novo · Sèmè"],
];

export default function CoverPage() {
  return (
    <div className="cover-stage">
      <div className="cover-grid" aria-hidden="true" />
      <div className="cover-halo" aria-hidden="true" />

      <div className="container-ebat relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center py-16 text-center">
        <span className="cover-eyebrow cover-rise" style={{ animationDelay: "60ms" }}>
          <span className="live-dot" /> ELECTRON Group · Bénin
        </span>

        <div className="cover-emblem cover-rise" style={{ animationDelay: "140ms" }}>
          <span className="cover-ring cover-ring-1" aria-hidden="true" />
          <span className="cover-ring cover-ring-2" aria-hidden="true" />
          <span className="cover-emblem-glow" aria-hidden="true" />
          <BrandMark size={176} animated />
        </div>

        <p className="cover-kicker cover-rise" style={{ animationDelay: "240ms" }}>
          AIs 360 · Plateforme BTP
        </p>
        <h1 className="cover-title cover-rise" style={{ animationDelay: "320ms" }}>
          E-Bâtisseurs
        </h1>
        <p className="cover-byline cover-rise" style={{ animationDelay: "400ms" }}>
          <span aria-hidden="true" /> BY ELECTRON <span aria-hidden="true" />
        </p>
        <p className="cover-tagline cover-rise" style={{ animationDelay: "470ms" }}>
          Construisez <em>sans rupture.</em>
        </p>
        <p className="cover-desc cover-rise" style={{ animationDelay: "540ms" }}>
          Matériaux, outillage et finitions livrés sur chantier. Stock réel par dépôt, devis en moins de
          5 minutes, paiement Mobile Money et un cerveau d&apos;entreprise réservé au fondateur.
        </p>

        <div className="cover-actions cover-rise" style={{ animationDelay: "610ms" }}>
          <Link href="/catalogue" className="btn btn-primary !px-6 !py-3.5 text-[14px]">
            Explorer le catalogue <Icon name="arrow" size={16} />
          </Link>
          <Link href="/" className="cover-btn-ghost">
            Découvrir la plateforme <Icon name="arrow" size={15} />
          </Link>
        </div>

        <div className="cover-stats cover-rise" style={{ animationDelay: "680ms" }}>
          {STATS.map(([value, label]) => (
            <div key={label} className="cover-stat">
              <p className="cover-stat-value">{value}</p>
              <p className="cover-stat-label">{label}</p>
            </div>
          ))}
        </div>

        <p className="cover-foot cover-rise" style={{ animationDelay: "750ms" }}>
          <Icon name="shield" size={13} /> Accès fondateur isolé · journal d&apos;audit immuable · refus par défaut
        </p>
      </div>
    </div>
  );
}
