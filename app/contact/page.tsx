import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez E-Bâtisseurs by ELECTRON : WhatsApp, téléphone, e-mail et assistance chantier au Bénin.",
};

export default function ContactPage() {
  const whatsapp = `https://wa.me/${env.whatsappNumber}?text=${encodeURIComponent("Bonjour E-Bâtisseurs, j'ai besoin d'un conseil chantier.")}`;

  return (
    <div className="container-ebat max-w-5xl py-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Assistance ELECTRON</p>
      <h1 className="display mt-2 text-[38px]">Parlons de votre chantier</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed muted">
        Une question sur un produit, une livraison, un devis ou un compte Pro ? L&apos;équipe E-Bâtisseurs répond
        du lundi au samedi, de 7 h 30 à 19 h.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="surface p-6 transition-transform hover:-translate-y-0.5">
          <Icon name="whatsapp" size={24} style={{ color: "var(--ok)" }} />
          <h2 className="mt-4 text-base font-semibold">WhatsApp</h2>
          <p className="mt-1 text-sm muted">{env.founderPhone}</p>
          <p className="mt-2 text-[11px] faint">Réponse rapide, photos et suivi de commande.</p>
        </a>
        <a href={`tel:${env.secondaryPhone.replace(/\s/g, "")}`} className="surface p-6 transition-transform hover:-translate-y-0.5">
          <Icon name="smartphone" size={24} style={{ color: "var(--accent)" }} />
          <h2 className="mt-4 text-base font-semibold">Téléphone</h2>
          <p className="mt-1 text-sm muted">{env.secondaryPhone}</p>
          <p className="mt-2 text-[11px] faint">Appels directs pour les comptes Pro et les urgences chantier.</p>
        </a>
        <a href="mailto:electronbusiness07@gmail.com" className="surface p-6 transition-transform hover:-translate-y-0.5">
          <Icon name="doc" size={24} style={{ color: "var(--accent)" }} />
          <h2 className="mt-4 text-base font-semibold">E-mail</h2>
          <p className="mt-1 break-all text-sm muted">electronbusiness07@gmail.com</p>
          <p className="mt-2 text-[11px] faint">Devis, factures, partenariats et demandes administratives.</p>
        </a>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="surface p-6">
          <h2 className="text-base font-semibold">Direction</h2>
          <p className="notranslate mt-3 text-sm font-semibold" translate="no">{env.founderName}</p>
          <p className="text-xs muted">Fondateur — ELECTRON Group</p>
          <p className="mt-3 text-xs muted">Cotonou, Bénin</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              <Icon name="whatsapp" size={14} /> Écrire au fondateur
            </a>
            <Link href="/chantiers" className="btn btn-sm">Compte Pro</Link>
          </div>
        </div>
        <div className="surface p-6">
          <h2 className="text-base font-semibold">Horaires</h2>
          <ul className="mt-3 space-y-2 text-sm muted">
            <li className="flex justify-between gap-4"><span>Lundi — Vendredi</span><span className="font-semibold" style={{ color: "var(--text)" }}>7 h 30 — 19 h</span></li>
            <li className="flex justify-between gap-4"><span>Samedi</span><span className="font-semibold" style={{ color: "var(--text)" }}>8 h — 14 h</span></li>
            <li className="flex justify-between gap-4"><span>Dimanche</span><span className="faint">Urgences WhatsApp uniquement</span></li>
          </ul>
          <p className="mt-4 text-[11px] faint">Livraison Cotonou, Calavi, Porto-Novo, Sèmè-Podji et autres villes sur étude.</p>
        </div>
      </div>
    </div>
  );
}
