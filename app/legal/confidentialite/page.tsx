import type { Metadata } from "next";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPage() {
  return (
    <article className="container-ebat max-w-3xl py-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Informations légales</p>
      <h1 className="display mt-2 text-[34px]">Politique de confidentialité</h1>
      <p className="mt-2 text-sm faint">Conforme à la loi béninoise sur la protection des données personnelles (APDP).</p>

      <div className="mt-8 space-y-6 text-[14px] leading-relaxed muted">
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Données collectées</h2>
          <p className="mt-2">
            Nom, téléphone, e-mail, adresse de livraison, historique de commandes, documents téléversés et journaux
            de connexion. Les secrets d'authentification (TOTP) sont chiffrés au repos. Aucun numéro de carte n'est stocké.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Finalités</h2>
          <p className="mt-2">
            Traitement des commandes, livraison, facturation, prévention de la fraude, amélioration du catalogue et
            communication de service. Aucune donnée n'est revendue.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Sous-traitants</h2>
          <p className="mt-2">
            Base de données hébergée chez Neon, application chez Vercel, e-mails transactionnels via Brevo, paiements via
            les prestataires Mobile Money, modèles d'IA via Google AI. Chaque sous-traitant est lié par un contrat de
            traitement des données.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Conservation</h2>
          <p className="mt-2">
            Les transcriptions vocales sont conservées 30 jours maximum puis supprimées automatiquement. Les journaux
            d'audit sont conservés 5 ans pour répondre aux obligations comptables et de sécurité. Les documents de
            chantier sont conservés pendant la durée du projet, puis 12 mois.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Vos droits</h2>
          <p className="mt-2">
            Vous disposez d'un droit d'accès, de rectification, d'effacement et d'opposition. Écrivez à
            privacy@electron.bj. Une réponse vous est apportée sous 30 jours. Vous pouvez saisir l'APDP en cas de litige.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Sécurité</h2>
          <p className="mt-2">
            Chiffrement des secrets, sessions signées côté serveur, limitation de débit, authentification forte pour le
            fondateur, agents isolés sans accès SQL libre, journal d'audit chaîné par hash, kill switch.
          </p>
        </section>
      </div>
    </article>
  );
}
