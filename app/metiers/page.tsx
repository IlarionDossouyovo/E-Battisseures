import Link from "next/link";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { TRADES, TRADE_TEMPLATE_LABELS } from "@/lib/trades";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Métiers du BTP — pages et templates premium",
  description:
    "Maçonnerie, plomberie, électricité, menuiserie, peinture, carrelage, toiture, climatisation, finitions, sécurité et outillage : une page professionnelle et des templates premium pour chaque corps de métier.",
  alternates: { canonical: `${env.appUrl}/metiers` },
};

export default function TradesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Métiers du BTP — E-Bâtisseurs",
    description: "Pages professionnelles et templates premium pour chaque corps de métier du bâtiment.",
    url: `${env.appUrl}/metiers`,
    hasPart: TRADES.map((trade) => ({
      "@type": "WebPage",
      name: trade.name,
      url: `${env.appUrl}/metiers/${trade.slug}`,
      description: trade.seoDescription,
    })),
  };

  return (
    <div className="trades-hub">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-ebat py-12">
        <nav className="mb-8 flex items-center gap-2 text-xs faint">
          <Link href="/" className="hover:underline">Accueil</Link><span>/</span><span>Métiers</span>
        </nav>

        <header className="trades-hub-hero">
          <p className="kicker">Corps de métier · Templates premium</p>
          <h1 className="display mt-2 max-w-4xl text-[42px] leading-[1.04] sm:text-[60px]">
            Chaque métier a sa page. <em>Chaque projet a son template.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed muted">
            Onze univers professionnels, des services cadrés, des formules premium personnalisées et les produits
            du catalogue qui vont avec. Trouvez votre métier, puis composez votre chantier.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/catalogue" className="btn btn-primary">Explorer le catalogue <Icon name="arrow" size={15} /></Link>
            <Link href="/estimation" className="btn">Estimer mon chantier</Link>
          </div>
        </header>

        <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TRADES.map((trade) => (
            <Link
              key={trade.slug}
              href={`/metiers/${trade.slug}`}
              className={`trade-card trade-${trade.template}`}
              style={{ "--trade-accent": trade.accent, "--trade-accent-2": trade.accent2 } as CSSProperties}
            >
              <div className="trade-card-top">
                <span className="trade-icon"><Icon name={trade.icon} size={22} /></span>
                <span className="trade-template-tag">{TRADE_TEMPLATE_LABELS[trade.template]}</span>
              </div>
              <h2 className="display mt-5 text-[26px] leading-tight">{trade.name}</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed muted">{trade.tagline}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {trade.services.slice(0, 3).map((service) => (
                  <span key={service.title} className="trade-chip">{service.title}</span>
                ))}
              </div>
              <div className="trade-card-foot">
                <span>{trade.templates.length} templates premium</span>
                <span className="trade-arrow"><Icon name="arrow" size={16} /></span>
              </div>
            </Link>
          ))}
        </section>

        <section className="trade-hub-band mt-12">
          <div>
            <p className="kicker">Une base commune</p>
            <h2 className="display mt-1 text-[30px]">Le catalogue derrière chaque page.</h2>
            <p className="mt-2 max-w-xl text-sm muted">
              Prix FCFA, stock par dépôt, paliers dégressifs et livraison chantier. Les pages métiers ne sont pas
              des vitrines : elles pointent vers des produits réels et commandables.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/catalogue" className="btn btn-primary">Voir les produits</Link>
            <Link href="/chantiers" className="btn">Comptes Pro</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
