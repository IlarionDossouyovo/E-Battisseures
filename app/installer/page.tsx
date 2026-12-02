import Link from "next/link";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { env } from "@/lib/env";
import { qrSvg } from "@/lib/qr";
import { InstallButton } from "@/components/install-button";
import { Icon } from "@/components/icons";
import { BrandMark } from "@/components/brand-logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Installer l'application",
  description:
    "Installez E-Bâtisseurs sur Android, iPhone ou ordinateur. Scannez le QR code, ajoutez l'application à votre écran d'accueil et commandez vos matériaux hors du navigateur.",
  alternates: { canonical: `${env.appUrl}/installer` },
};

const STEPS = [
  {
    icon: "smartphone",
    title: "Android",
    lines: ["Ouvrez le lien ou scannez le QR code.", "Menu ⋮ → « Installer l'application ».", "Confirmez : l'icône apparaît sur l'écran d'accueil."],
  },
  {
    icon: "download",
    title: "iPhone / iPad",
    lines: ["Ouvrez le site dans Safari.", "Bouton Partager → « Sur l'écran d'accueil ».", "Nommez l'application puis « Ajouter »."],
  },
  {
    icon: "grid",
    title: "Ordinateur",
    lines: ["Ouvrez le site dans Chrome ou Edge.", "Icône d'installation dans la barre d'adresse.", "L'application s'ouvre dans sa propre fenêtre."],
  },
];

const BENEFITS = [
  ["Accès direct", "L'icône E-Bâtisseurs reste sur votre écran, sans passer par le navigateur."],
  ["Plus rapide", "Le catalogue et les pages déjà visitées se chargent instantanément."],
  ["Mode chantier", "Consultation des produits et du panier même avec une connexion instable."],
  ["Toujours à jour", "Aucune mise à jour manuelle : la dernière version est servie automatiquement."],
];

export default async function InstallerPage() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? new URL(env.appUrl).host;
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const installUrl = `${protocol}://${host}/installer?source=qr`;
  const qr = await qrSvg(installUrl, 320);

  return (
    <div className="installer-page">
      <div className="container-ebat py-12">
        <nav className="mb-8 flex items-center gap-2 text-xs faint">
          <Link href="/" className="hover:underline">Accueil</Link><span>/</span><span>Installer l&apos;application</span>
        </nav>

        <section className="installer-hero">
          <div className="installer-copy">
            <p className="kicker">Application E-Bâtisseurs</p>
            <h1 className="display mt-2 text-[40px] leading-[1.05] sm:text-[54px]">
              Votre chantier <em>dans la poche.</em>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed muted">
              Installez E-Bâtisseurs sur votre téléphone ou votre ordinateur en quelques secondes.
              Catalogue, devis, panier et suivi de commande restent accessibles depuis une icône dédiée,
              sans store ni fichier APK.
            </p>
            <div className="mt-6"><InstallButton /></div>
            <p className="mt-3 flex items-center gap-2 text-[11.5px] faint">
              <Icon name="shield" size={14} /> Installation officielle · aucune permission superflue
            </p>
          </div>

          <div className="installer-qr-card">
            <div className="installer-qr-head">
              <BrandMark size={42} />
              <div>
                <p className="text-sm font-semibold">Scanner pour installer</p>
                <p className="text-[11px] faint">Android · iPhone · tablette</p>
              </div>
            </div>
            <div className="installer-qr-frame" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="installer-qr-url">{installUrl.replace(/^https?:\/\//, "")}</p>
            <p className="text-center text-[11px] faint">Le QR code ouvre directement cette page d&apos;installation.</p>
          </div>
        </section>

        <section id="etapes-installation" className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">Trois étapes</p>
              <h2 className="display mt-1 text-[30px]">Installer selon votre appareil</h2>
            </div>
            <p className="text-xs faint">Aucun téléchargement de fichier n&apos;est nécessaire.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.title} className="surface p-5">
                <span className="installer-step-icon"><Icon name={step.icon} size={20} /></span>
                <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                <ol className="mt-3 space-y-2 text-[12.5px] leading-relaxed muted">
                  {step.lines.map((line, index) => (
                    <li key={line} className="flex gap-2">
                      <span className="installer-step-number">{index + 1}</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(([title, text]) => (
            <div key={title} className="surface p-5">
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-2 text-[12px] leading-relaxed muted">{text}</p>
            </div>
          ))}
        </section>

        <section className="installer-final mt-12">
          <div>
            <p className="kicker">Prêt à construire</p>
            <h2 className="display mt-1 text-[28px]">Ouvrez le catalogue, le reste suit.</h2>
            <p className="mt-2 text-sm muted">Vos prix, vos stocks et votre panier sont déjà synchronisés.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/catalogue" className="btn btn-primary">Explorer le catalogue <Icon name="arrow" size={15} /></Link>
            <Link href="/couverture" className="btn">Voir la couverture</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
