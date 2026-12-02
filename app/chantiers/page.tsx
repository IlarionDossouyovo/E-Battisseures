import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Comptes Pro & gestion de chantiers",
  description: "Devis, encours client, prix négociés, multi-utilisateurs et facturation pour les entreprises du BTP au Bénin.",
};

export default function ProPage() {
  return (
    <div className="container-ebat py-12">
      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="badge badge-accent"><Icon name="helmet" size={13} /> Offre professionnels</span>
          <h1 className="display mt-4 text-[42px] leading-tight">Votre chantier,<br />piloté au franc près.</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed muted">
            Un compte Pro centralise vos devis, commandes, livraisons et factures. Vos équipes commandent,
            vous gardez le contrôle du budget et des encours.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {[
              ["doc", "Devis en 5 minutes", "Partage WhatsApp, conversion en commande, validité 14 jours."],
              ["chart", "Encours et plafond", "Blocage automatique au-delà du plafond validé."],
              ["truck", "Livraison planifiée", "Créneaux par dépôt, preuve photo et signature."],
              ["user", "Multi-utilisateurs", "Rôles séparés et journal d'audit par action."],
              ["shield", "Prix négociés", "Grilles tarifaires dédiées aux volumes."],
              ["clock", "Paiement échelonné", "Échéancier et relances automatiques."],
            ].map(([icon, title, text]) => (
              <div key={title} className="surface p-4">
                <Icon name={icon} size={18} style={{ color: "var(--accent)" }} />
                <p className="mt-2 text-[13px] font-semibold">{title}</p>
                <p className="mt-1 text-[11.5px] muted">{text}</p>
              </div>
            ))}
          </div>

          <div className="surface mt-6 p-5">
            <h2 className="text-sm font-semibold">Comment ouvrir un compte Pro</h2>
            <ol className="mt-3 space-y-2 text-[12.5px] muted">
              <li>1. Créez votre compte en indiquant votre entreprise.</li>
              <li>2. Activez la double authentification (TOTP).</li>
              <li>3. Notre équipe vérifie votre IFU et fixe votre plafond d'encours.</li>
              <li>4. Recevez vos prix négociés et invitez vos collaborateurs.</li>
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface p-6">
            <h2 className="text-lg font-semibold">Demander un compte Pro</h2>
            <p className="mt-1 text-xs muted">Réponse sous 24 heures ouvrées.</p>
            <div className="mt-4 space-y-2">
              <Link href="/inscription?pro=1" className="btn btn-primary w-full">Créer mon compte Pro <Icon name="arrow" size={15} /></Link>
              {env.whatsappConfigured ? (
                <a
                  href={`https://wa.me/${env.whatsappNumber}?text=${encodeURIComponent("Bonjour, je souhaite ouvrir un compte Pro E-Bâtisseurs")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn w-full"
                >
                  <Icon name="whatsapp" size={16} /> Parler à un conseiller
                </a>
              ) : (
                <a
                  href={`mailto:${env.brevoSenderEmail}?subject=${encodeURIComponent("Compte Pro E-Bâtisseurs")}`}
                  className="btn w-full"
                >
                  <Icon name="doc" size={16} /> Écrire à l&apos;équipe
                </a>
              )}
            </div>
            <div className="mt-4 rounded-lg p-3 text-[11px] muted" style={{ background: "var(--bg-elevated)" }}>
              Pièces à prévoir : IFU, registre de commerce, contact du responsable achats.
            </div>
          </div>

          <div className="surface p-6">
            <p className="text-[11px] uppercase tracking-wider faint">Ils construisent avec nous</p>
            <div className="mt-3 space-y-2">
              {["BTP Sèmè Construction", "Villa Fidjrossè", "Groupe Immobilier Calavi"].map((name) => (
                <div key={name} className="flex items-center justify-between rounded-lg border px-3 py-2" style={{ background: "var(--bg-elevated)" }}>
                  <span className="text-[12px] font-medium">{name}</span>
                  <span className="badge badge-ok">vérifié</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
