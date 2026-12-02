import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Parrainage et apporteurs d'affaires",
  description: "Gagnez 5 000 FCFA par filleul et 2 % de commission comme apporteur d'affaires E-Bâtisseurs.",
};

export default async function ReferralPage() {
  const [topReferrers, totalReferrals] = await Promise.all([
    db.user.findMany({
      where: { referrerLinks: { some: {} } },
      select: { name: true, _count: { select: { referrerLinks: true } } },
      orderBy: { referrerLinks: { _count: "desc" } },
      take: 5,
    }),
    db.referral.count(),
  ]);

  return (
    <div className="container-ebat py-12">
      <div className="mx-auto max-w-2xl text-center">
        <span className="badge badge-accent"><Icon name="sparkle" size={13} /> Programme de croissance</span>
        <h1 className="display mt-4 text-[42px] leading-tight">Votre réseau vaut de l'or.</h1>
        <p className="mt-3 text-[15px] muted">
          Recommandez E-Bâtisseurs à un artisan, un maçon, un promoteur. Vous gagnez, il gagne,
          et le chantier avance plus vite.
        </p>
      </div>

      <div className="mt-9 grid gap-4 md:grid-cols-3">
        {[
          ["5 000 FCFA", "Pour le parrain", "Crédité dès la première commande payée du filleul.", "user"],
          ["5 000 FCFA", "Pour le filleul", "Déduit de sa première commande éligible.", "sparkle"],
          ["2 %", "Commission apporteur", "Pour les apporteurs d'affaires réguliers, plafonnée et suivie.", "trend"],
        ].map(([value, label, text, icon]) => (
          <div key={label} className="surface p-5 text-center">
            <Icon name={icon} size={20} style={{ color: "var(--accent)", margin: "0 auto" }} />
            <p className="display mt-2 text-[30px]" style={{ color: "var(--accent-strong)" }}>{value}</p>
            <p className="text-sm font-semibold">{label}</p>
            <p className="mt-1 text-[11.5px] muted">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="surface p-6">
          <h2 className="text-lg font-semibold">Comment ça marche</h2>
          <ol className="mt-3 space-y-3 text-[13px] muted">
            {[
              "Créez votre compte et récupérez votre code personnel.",
              "Partagez votre lien sur WhatsApp, en chantier ou en famille.",
              "Votre filleul commande : la récompense est déclenchée au paiement.",
              "Suivez vos conversions dans votre espace client.",
            ].map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex gap-2">
            <Link href="/inscription" className="btn btn-primary">Créer mon compte</Link>
            <Link href="/connexion" className="btn">J'ai déjà un compte</Link>
          </div>
        </div>

        <div className="surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Classement</h2>
            <span className="badge">{totalReferrals} conversions</span>
          </div>
          <div className="mt-3 space-y-2">
            {topReferrers.map((referrer, index) => (
              <div key={referrer.name} className="flex items-center justify-between rounded-lg border px-3 py-2.5" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: index === 0 ? "var(--accent)" : "var(--surface-2)", color: index === 0 ? "var(--accent-contrast)" : "var(--text-muted)" }}>
                    {index + 1}
                  </span>
                  <span className="text-[12.5px] font-medium">{referrer.name}</span>
                </div>
                <span className="badge badge-ok">{referrer._count.referrerLinks} filleul(s)</span>
              </div>
            ))}
            {topReferrers.length === 0 && <p className="text-xs muted">Le classement s'ouvrira avec les premières conversions.</p>}
          </div>
          <p className="mt-4 text-[11px] faint">
            Les récompenses sont versées sous forme d'avoir sur commande ou de crédit Mobile Money, après vérification
            anti-fraude. Un compte par personne. Les commandes annulées ne comptent pas.
          </p>
        </div>
      </div>
    </div>
  );
}
