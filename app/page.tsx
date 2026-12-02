import Link from "next/link";
import { db } from "@/lib/db";
import { featuredProducts, listCategories } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { Icon } from "@/components/icons";
import { formatXof } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [categories, featured, productCount, warehouseCount, orders30, revenue30, aiCost30, activeAgents, lowStockRows, overdueInvoices, pendingApprovals] =
    await Promise.all([
      listCategories(),
      featuredProducts(8),
      db.product.count({ where: { isActive: true } }),
      db.warehouse.count({ where: { isActive: true } }),
      db.order.count({ where: { createdAt: { gte: since } } }),
      db.order.aggregate({
        _sum: { totalXof: true },
        where: { status: { in: ["CONFIRMED", "DELIVERED"] }, confirmedAt: { gte: since } },
      }),
      db.agentRun.aggregate({ _sum: { costXof: true }, where: { createdAt: { gte: since } } }),
      db.agent.count({ where: { isEnabled: true } }),
      db.stock.findMany({ select: { quantity: true, reserved: true, minLevel: true } }),
      db.invoice.count({ where: { status: { in: ["ISSUED", "PARTIALLY_PAID"] }, dueDate: { lt: new Date() } } }),
      db.approval.count({ where: { status: "PENDING" } }),
    ]);

  const revenue = revenue30._sum.totalXof ?? 0;
  const aiCost = aiCost30._sum.costXof ?? 0;
  const lowStockCount = lowStockRows.filter((s) => s.quantity - s.reserved <= s.minLevel).length;
  const ratio = revenue > 0 ? (aiCost / revenue) * 100 : null;
  const aiRatio = ratio === null ? "—" : ratio > 0 && ratio < 0.05 ? "< 0,1 %" : `${ratio.toFixed(1).replace(".", ",")} %`;
  const brief = `« ${lowStockCount} alerte${lowStockCount > 1 ? "s" : ""} stock, ${overdueInvoices} facture${overdueInvoices > 1 ? "s" : ""} en retard, ${pendingApprovals} approbation${pendingApprovals > 1 ? "s" : ""} en attente. ${
    lowStockCount > 0 ? "Proposition : réapprovisionner les références sous seuil." : "Aucune action critique requise."
  } »`;

  return (
    <>
      <section className="hero-glow relative overflow-hidden border-b">
        <div className="grid-pattern absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-ebat relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="fade-up">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="badge badge-accent"><Icon name="pin" size={13} /> Bénin · Afrique de l'Ouest</span>
              <span className="badge"><span className="live-dot" /> {productCount} références en stock</span>
            </div>
            <h1 className="display text-[42px] font-medium sm:text-[56px] lg:text-[64px]">
              Construisez
              <br />
              <span style={{ color: "var(--accent-strong)" }}>sans rupture.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed muted">
              Matériaux, outillage et finitions BTP au juste prix, en FCFA. Stock réel par dépôt,
              livraison sur chantier, devis en moins de 5 minutes et paiement Mobile Money.
            </p>
            <div className="mt-7 max-w-xl">
              <SearchBar large />
            </div>
            <div className="mt-7 grid max-w-xl grid-cols-3 gap-4">
              {[
                ["Livraison", "24-72 h", "truck"],
                ["Paiement", "Mobile Money", "shield"],
                ["Devis", "< 5 min", "clock"],
              ].map(([label, value, icon]) => (
                <div key={label} className="rounded-xl border p-3" style={{ background: "var(--surface)" }}>
                  <Icon name={icon} size={16} style={{ color: "var(--accent)" }} />
                  <p className="mt-2 text-[10px] uppercase tracking-wider faint">{label}</p>
                  <p className="text-sm font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div
              className="surface overflow-hidden p-5"
              style={{ background: "linear-gradient(160deg, #12171d 0%, #0b0f13 100%)", borderColor: "#2a323b" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="live-dot" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "#d9b45f" }}>
                    Tour de contrôle 360
                  </p>
                </div>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "rgba(217,180,95,.14)", color: "#e8c87f" }}>
                  FONDATEUR
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  ["CA 30 jours", formatXof(revenue)],
                  ["Commandes", String(orders30)],
                  ["Agents actifs", String(activeAgents)],
                  ["Coût IA / CA", aiRatio],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border p-3" style={{ background: "rgba(255,255,255,.03)", borderColor: "#232b34" }}>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "#8b96a3" }}>{label}</p>
                    <p className="mt-1 text-lg font-semibold" style={{ color: "#f2f4f7", fontFamily: "var(--font-display)" }}>{value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border p-3.5" style={{ background: "rgba(255,255,255,.03)", borderColor: "#232b34" }}>
                <p className="text-[10px] uppercase tracking-wider" style={{ color: "#8b96a3" }}>Brief de l'orchestrateur</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "#cfd6de" }}>
                  {brief}
                </p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-full px-2 py-1 text-[10px] font-semibold" style={{ background: "rgba(217,180,95,.16)", color: "#e8c87f" }}>
                    N2 · approbation requise
                  </span>
                  <span className="rounded-full px-2 py-1 text-[10px]" style={{ background: "rgba(255,255,255,.06)", color: "#9aa5b1" }}>
                    sources citées
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[10.5px]" style={{ color: "#7c8794" }}>
                <span>{warehouseCount} dépôts connectés</span>
                <span>Accès exclusif · refus par défaut</span>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 rounded-xl border px-3 py-2 text-[11px] font-medium" style={{ background: "var(--surface)", boxShadow: "var(--shadow)" }}>
              <Icon name="lock" size={13} style={{ display: "inline", marginRight: 5, color: "var(--accent)" }} />
              Agents isolés · journal immuable
            </div>
          </div>
        </div>
      </section>

      <section className="container-ebat py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Catalogue</p>
            <h2 className="display mt-1 text-[28px]">Tous les corps de métier</h2>
          </div>
          <Link href="/catalogue" className="btn btn-sm">Tout voir <Icon name="arrow" size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalogue?categorie=${category.slug}`}
              className="card group flex flex-col gap-2 p-4"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-lg"
                style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}
              >
                <Icon name={category.icon ?? "spark"} size={18} />
              </span>
              <span className="text-[13px] font-semibold leading-tight">{category.name}</span>
              <span className="text-[10.5px] faint">{category._count.products} références</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-ebat py-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Sélection chantier</p>
            <h2 className="display mt-1 text-[28px]">Les indispensables</h2>
          </div>
          <Link href="/catalogue?tri=prix_asc" className="btn btn-sm">Comparer les prix <Icon name="arrow" size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-ebat py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface overflow-hidden p-7 lg:p-9">
            <span className="badge badge-accent"><Icon name="doc" size={13} /> Estimation chantier</span>
            <h2 className="display mt-4 text-[30px] leading-tight">Une photo, un plan.<br />Votre liste de matériaux.</h2>
            <p className="mt-3 text-sm leading-relaxed muted">
              Téléversez une photo de chantier ou un plan PDF : le pipeline sécurisé (antivirus, stockage chiffré,
              extraction) produit un métré structuré avec un score de confiance. Validation humaine obligatoire
              en dessous du seuil.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                "Photos, plans PDF, fichiers Excel/CSV, notes vocales",
                "Score de confiance affiché sur chaque résultat",
                "Avertissement : estimation indicative à valider par un professionnel",
                "Aucune instruction cachée dans un fichier n'est exécutée",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Icon name="check" size={16} style={{ color: "var(--ok)", flexShrink: 0, marginTop: 2 }} />
                  <span className="muted">{item}</span>
                </li>
              ))}
            </ul>
            <Link href="/estimation" className="btn btn-primary mt-6">Analyser un document <Icon name="arrow" size={15} /></Link>
          </div>

          <div className="surface relative overflow-hidden p-7 lg:p-9" style={{ background: "var(--bg-elevated)" }}>
            <span className="badge"><Icon name="user" size={13} /> Comptes Pro & chantiers</span>
            <h2 className="display mt-4 text-[30px] leading-tight">Un chantier,<br />un budget, une équipe.</h2>
            <p className="mt-3 text-sm leading-relaxed muted">
              Devis et bons de commande, prix négociés, encours client, facturation et comptes
              multi-utilisateurs par entreprise. Chaque commande est rattachée à un projet chantier.
            </p>
            <div className="mt-6 space-y-3">
              {[
                ["Devis partageable WhatsApp", "Aperçu, validité 14 jours, conversion en commande"],
                ["Encours et plafond client", "Suivi temps réel, blocage automatique au plafond"],
                ["Multi-utilisateurs", "Rôles séparés, journal d'audit par action"],
              ].map(([title, subtitle]) => (
                <div key={title} className="flex items-start gap-3 rounded-xl border p-3.5" style={{ background: "var(--surface)" }}>
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                    <Icon name="check" size={14} />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold">{title}</p>
                    <p className="text-[11.5px] faint">{subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/chantiers" className="btn mt-6">Découvrir l'offre Pro <Icon name="arrow" size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="container-ebat py-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Aller plus loin</p>
            <h2 className="display mt-1 text-[28px]">Métiers, conseils et application</h2>
          </div>
          <Link href="/metiers" className="btn btn-sm">Tous les métiers <Icon name="arrow" size={14} /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/metiers" className="surface group p-5 transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}><Icon name="helmet" size={19} /></span>
            <h3 className="mt-4 text-base font-semibold">11 métiers, 33 templates</h3>
            <p className="mt-1.5 text-[12px] leading-relaxed muted">Pages premium par corps de métier, prestations et formules personnalisées.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color: "var(--accent-strong)" }}>Explorer <Icon name="arrow" size={14} /></span>
          </Link>
          <Link href="/blog" className="surface group p-5 transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}><Icon name="doc" size={19} /></span>
            <h3 className="mt-4 text-base font-semibold">Le blog chantier</h3>
            <p className="mt-1.5 text-[12px] leading-relaxed muted">Prix, budgets, étanchéité, carrelage et sécurité : des guides concrets.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color: "var(--accent-strong)" }}>Lire les articles <Icon name="arrow" size={14} /></span>
          </Link>
          <Link href="/installer" className="surface group p-5 transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}><Icon name="qr" size={19} /></span>
            <h3 className="mt-4 text-base font-semibold">Installer l&apos;application</h3>
            <p className="mt-1.5 text-[12px] leading-relaxed muted">Scannez le QR code, ajoutez l&apos;icône et gardez le catalogue à portée de main.</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color: "var(--accent-strong)" }}>Voir le QR code <Icon name="arrow" size={14} /></span>
          </Link>
        </div>
      </section>

      <section className="container-ebat pb-16">
        <div
          className="relative overflow-hidden rounded-2xl border p-8 lg:p-12"
          style={{ background: "linear-gradient(130deg, #10151b 0%, #171d24 55%, #221c10 100%)", borderColor: "#2a323b" }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "#d9b45f" }}>Parrainage & apporteurs d'affaires</p>
              <h2 className="display mt-3 text-[30px] text-white">Votre réseau vaut de l'or.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "#aab4c0" }}>
                Double récompense parrain/filleul, classement des apporteurs, commissions suivies.
                Partagez un devis ou un panier en un clic sur WhatsApp.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/parrainage" className="btn btn-primary">Devenir apporteur</Link>
                <a href="https://wa.me/?text=Je%20recommande%20E-B%C3%A2tisseurs%20by%20ELECTRON" target="_blank" rel="noopener noreferrer" className="btn" style={{ background: "transparent", color: "#e8c87f", borderColor: "#3a3424" }}>
                  <Icon name="whatsapp" size={16} /> Partager sur WhatsApp
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["5 000 FCFA", "pour le parrain"],
                ["5 000 FCFA", "pour le filleul"],
                ["2 %", "commission apporteur"],
                ["0 FCFA", "coût d'inscription"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl border p-4" style={{ background: "rgba(255,255,255,.03)", borderColor: "#2a323b" }}>
                  <p className="text-xl font-semibold" style={{ color: "#f0d79a", fontFamily: "var(--font-display)" }}>{value}</p>
                  <p className="mt-1 text-[11px]" style={{ color: "#8f9aa6" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
