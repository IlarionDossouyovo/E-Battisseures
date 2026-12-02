import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function CgvPage() {
  return (
    <article className="container-ebat max-w-3xl py-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Informations légales</p>
      <h1 className="display mt-2 text-[34px]">Conditions générales de vente</h1>
      <p className="mt-2 text-sm faint">Version du 2 décembre 2026 · E-Bâtisseurs by ELECTRON, Bénin.</p>

      <div className="mt-8 space-y-6 text-[14px] leading-relaxed muted">
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>1. Objet</h2>
          <p className="mt-2">
            Les présentes conditions régissent la vente en ligne de matériaux de construction, d'outillage et de finitions
            par E-Bâtisseurs by ELECTRON au Bénin. Toute commande implique leur acceptation sans réserve.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>2. Prix</h2>
          <p className="mt-2">
            Les prix sont exprimés en francs CFA (XOF), toutes taxes comprises, hors frais de livraison. Ils sont
            recalculés côté serveur au moment de la commande ; aucun prix transmis par le navigateur n'est retenu.
            Les paliers dégressifs s'appliquent automatiquement selon les quantités.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>3. Commande et paiement</h2>
          <p className="mt-2">
            Les paiements sont opérés par Mobile Money, carte bancaire, virement ou à la livraison. La commande est
            confirmée après validation du prestataire de paiement. Le stock est réservé puis décrémenté à la confirmation.
            Les paiements échelonnés sont soumis à validation d'un encours client.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>4. Livraison</h2>
          <p className="mt-2">
            Les délais indicatifs sont de 24 à 72 heures selon le dépôt et la ville. La livraison est gratuite dès
            500 000 FCFA de marchandises à Cotonou, Abomey-Calavi et Porto-Novo. Toute livraison est accompagnée
            d'une preuve photo et d'une signature du réceptionnaire.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>5. Retours et garanties</h2>
          <p className="mt-2">
            Les produits non ouverts et non endommagés peuvent être retournés sous 7 jours, sur présentation de la facture.
            Les matériaux entamés, les mélanges et les produits sur mesure ne sont pas repris. La garantie fabricant
            s'applique selon les conditions du fournisseur.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>6. Responsabilité</h2>
          <p className="mt-2">
            Les estimations issues de photos ou de plans sont indicatives et ne constituent pas un devis contractuel.
            Le client doit faire valider les quantités par un professionnel qualifié. E-Bâtisseurs ne saurait être
            tenu responsable d'une sous-évaluation liée à des informations incomplètes.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>7. Litiges</h2>
          <p className="mt-2">
            Les parties privilégient une résolution amiable. À défaut, les tribunaux de Cotonou sont compétents.
            Le droit béninois s'applique.
          </p>
        </section>
      </div>
    </article>
  );
}
