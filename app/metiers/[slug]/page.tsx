import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TRADES, TRADE_TEMPLATE_LABELS, findTrade } from "@/lib/trades";
import { searchProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const trade = findTrade(slug);
  if (!trade) return { title: "Métier introuvable" };
  return {
    title: trade.seoTitle,
    description: trade.seoDescription,
    alternates: { canonical: `${env.appUrl}/metiers/${trade.slug}` },
    openGraph: { title: trade.seoTitle, description: trade.seoDescription, type: "website" },
  };
}

export default async function TradePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trade = findTrade(slug);
  if (!trade) notFound();

  const result = await searchProducts({ category: trade.category, perPage: 4 });
  const relatedTrades = TRADES.filter((item) => item.slug !== trade.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${trade.name} — E-Bâtisseurs`,
        serviceType: trade.name,
        description: trade.seoDescription,
        areaServed: ["Cotonou", "Abomey-Calavi", "Porto-Novo", "Sèmè-Podji"],
        provider: { "@type": "Organization", name: "E-Bâtisseurs by ELECTRON", url: env.appUrl },
        url: `${env.appUrl}/metiers/${trade.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: trade.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div
      className={`trade-page trade-${trade.template}`}
      style={{ "--trade-accent": trade.accent, "--trade-accent-2": trade.accent2 } as CSSProperties}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="trade-page-grid" aria-hidden="true" />
      <div className="container-ebat relative py-10">
        <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs faint">
          <Link href="/" className="hover:underline">Accueil</Link><span>/</span>
          <Link href="/metiers" className="hover:underline">Métiers</Link><span>/</span>
          <span>{trade.name}</span>
        </nav>

        <header className="trade-hero">
          <div className="trade-hero-copy">
            <span className="trade-eyebrow"><span className="live-dot" /> {trade.kicker}</span>
            <h1 className="display mt-3 text-[40px] leading-[1.04] sm:text-[56px]">{trade.name}</h1>
            <p className="trade-tagline">{trade.tagline}</p>
            <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed" style={{ color: "var(--trade-muted)" }}>
              {trade.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/catalogue?categorie=${trade.category}`} className="btn btn-primary">
                Commander les matériaux <Icon name="arrow" size={15} />
              </Link>
              <Link href="/estimation" className="btn">Demander une estimation</Link>
            </div>
            <div className="trade-stats">
              {trade.stats.map(([value, label]) => (
                <div key={label} className="trade-stat">
                  <p className="trade-stat-value">{value}</p>
                  <p className="trade-stat-label">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="trade-emblem">
            <span className="trade-emblem-ring trade-emblem-ring-a" aria-hidden="true" />
            <span className="trade-emblem-ring trade-emblem-ring-b" aria-hidden="true" />
            <span className="trade-emblem-icon"><Icon name={trade.icon} size={58} /></span>
            <p className="trade-emblem-label">{TRADE_TEMPLATE_LABELS[trade.template]}</p>
            <p className="trade-emblem-note">Design premium personnalisé</p>
            <div className="trade-emblem-tags">
              {trade.keywords.slice(0, 3).map((keyword) => <span key={keyword}>{keyword}</span>)}
            </div>
          </div>
        </header>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Prestations</p>
              <h2 className="display mt-1 text-[32px]">Ce que couvre ce métier</h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed faint">
              Chaque prestation est reliée aux produits, aux quantités et aux délais du catalogue.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trade.services.map((service) => (
              <article key={service.title} className="trade-service">
                <span className="trade-service-icon"><Icon name={service.icon} size={19} /></span>
                <h3 className="mt-3 text-sm font-semibold">{service.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: "var(--trade-muted)" }}>{service.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Templates premium</p>
              <h2 className="display mt-1 text-[32px]">Trois formules, un même standard</h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed faint">
              Des cadres de mission prêts à adapter à votre chantier, du plus simple au plus complet.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {trade.templates.map((template) => (
              <article key={template.name} className={`trade-template ${template.highlight ? "is-highlight" : ""}`}>
                {template.highlight && <span className="trade-template-badge">Recommandé</span>}
                <p className="trade-template-price">{template.price}</p>
                <h3 className="display mt-2 text-[25px]">{template.name}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: "var(--trade-muted)" }}>{template.text}</p>
                <ul className="mt-4 space-y-2">
                  {template.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[12px]" style={{ color: "var(--trade-muted)" }}>
                      <Icon name="check" size={14} style={{ color: "var(--trade-accent)", flex: "0 0 auto", marginTop: 1 }} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/estimation" className={`btn mt-5 w-full ${template.highlight ? "btn-primary" : ""}`}>
                  Cadrer ce template <Icon name="arrow" size={14} />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Produits liés</p>
              <h2 className="display mt-1 text-[32px]">Les matériaux de ce métier</h2>
            </div>
            <Link href={`/catalogue?categorie=${trade.category}`} className="btn btn-sm">
              Tout voir <Icon name="arrow" size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {result.items.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          {result.items.length === 0 && (
            <div className="trade-empty">Le catalogue de ce métier est en cours d&apos;enrichissement.</div>
          )}
        </section>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Méthode</p>
              <h2 className="display mt-1 text-[32px]">Du besoin à la livraison</h2>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {trade.process.map((step, index) => (
              <article key={step.title} className="trade-process">
                <span className="trade-process-number">0{index + 1}</span>
                <h3 className="mt-3 text-sm font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: "var(--trade-muted)" }}>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Questions fréquentes</p>
              <h2 className="display mt-1 text-[32px]">Avant de commander</h2>
            </div>
          </div>
          <div className="trade-faq">
            {trade.faq.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="trade-section">
          <div className="trade-section-head">
            <div>
              <p className="kicker">Continuer</p>
              <h2 className="display mt-1 text-[28px]">Les métiers voisins</h2>
            </div>
            <Link href="/metiers" className="btn btn-sm">Tous les métiers</Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {relatedTrades.map((item) => (
              <Link
                key={item.slug}
                href={`/metiers/${item.slug}`}
                className="trade-related"
                style={{ "--trade-accent": item.accent } as CSSProperties}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.name}</span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
          </div>
        </section>

        <section className="trade-final">
          <div>
            <p className="kicker">Passer commande</p>
            <h2 className="display mt-1 text-[30px]">Votre métier, vos quantités, votre devis.</h2>
            <p className="mt-2 text-sm" style={{ color: "var(--trade-muted)" }}>
              Les prix sont en FCFA, la TVA est calculée et la livraison est confirmée avant paiement.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/catalogue?categorie=${trade.category}`} className="btn btn-primary">Voir les produits</Link>
            <Link href="/panier" className="btn">Composer mon devis</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
