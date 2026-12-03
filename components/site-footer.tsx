import Link from "next/link";
import { Icon } from "./icons";
import { BrandMark } from "./brand-logo";
import { env } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t" style={{ background: "var(--bg-elevated)" }}>
      <div className="container-ebat grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="notranslate flex items-center gap-2.5" translate="no">
            <BrandMark size={36} />
            <div>
              <p className="text-sm font-semibold">E-Bâtisseurs by ELECTRON</p>
              <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-faint)" }}>
                Matériaux · BTP · Afrique de l'Ouest
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed muted">
            Catalogue complet, livraison sur chantier, paiement Mobile Money et paiement échelonné.
            Prix en FCFA, stocks par dépôt, accompagnement des professionnels du BTP au Bénin.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="badge"><Icon name="truck" size={13} /> Livraison 24-72 h</span>
            <span className="badge"><Icon name="shield" size={13} /> Paiement sécurisé</span>
            <span className="badge"><Icon name="pin" size={13} /> Cotonou · Porto-Novo · Calavi</span>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--text-faint)" }}>
            Plateforme
          </p>
          <ul className="space-y-2 text-sm muted">
            <li><Link href="/catalogue" className="hover:underline">Catalogue</Link></li>
            <li><Link href="/metiers" className="hover:underline">Métiers & templates</Link></li>
            <li><Link href="/blog" className="hover:underline">Blog chantier</Link></li>
            <li><Link href="/installer" className="hover:underline">Installer l&apos;application</Link></li>
            <li><Link href="/estimation" className="hover:underline">Estimation par photo</Link></li>
            <li><Link href="/chantiers" className="hover:underline">Comptes Pro</Link></li>
            <li><Link href="/espace" className="hover:underline">Espace client & équipe</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/parrainage" className="hover:underline">Parrainage</Link></li>
            <li><Link href="/paiement/simulateur" className="hover:underline">Simulateur de paiement</Link></li>
            <li><Link href="/couverture" className="hover:underline">Page de couverture</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--text-faint)" }}>
            Informations
          </p>
          <ul className="space-y-2 text-sm muted">
            <li><Link href="/legal/cgv" className="hover:underline">Conditions générales</Link></li>
            <li><Link href="/legal/confidentialite" className="hover:underline">Confidentialité</Link></li>
            <li><Link href="/legal/mentions" className="hover:underline">Mentions légales</Link></li>
            <li>
              <a
                href={`https://wa.me/${env.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                <Icon name="whatsapp" size={14} /> WhatsApp {env.founderPhone}
              </a>
            </li>
            <li><a href={`tel:${env.secondaryPhone.replace(/\s/g, "")}`} className="hover:underline">{env.secondaryPhone}</a></li>
            <li><a href="mailto:electronbusiness07@gmail.com" className="hover:underline">electronbusiness07@gmail.com</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container-ebat flex flex-col gap-2 py-5 text-xs faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ELECTRON Group — Bénin. Tous droits réservés.</p>
          <p>FCFA par défaut · Français + 15 langues · Mode basse connectivité</p>
        </div>
      </div>
    </footer>
  );
}
