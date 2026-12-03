import { env } from "@/lib/env";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsPage() {
  return (
    <article className="container-ebat max-w-3xl py-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Informations légales</p>
      <h1 className="display mt-2 text-[34px]">Mentions légales</h1>

      <div className="mt-8 space-y-6 text-[14px] leading-relaxed muted">
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Éditeur</h2>
          <p className="mt-2">
            ELECTRON Group — E-Bâtisseurs<br />
            Cotonou, Bénin<br />
            Contact : electronbusiness07@gmail.com · {env.founderPhone} · {env.secondaryPhone}
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Directeur de publication</h2>
          <p className="mt-2">{env.founderName}, fondateur ELECTRON.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Hébergement</h2>
          <p className="mt-2">
            Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.<br />
            Base de données : Neon Inc. (PostgreSQL managé, région Europe).<br />
            Exécution des tâches : Render Services, Inc.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>Propriété intellectuelle</h2>
          <p className="mt-2">
            La marque E-Bâtisseurs, le logo ELECTRON et l'ensemble des contenus sont protégés. Toute reproduction
            sans autorisation écrite est interdite.
          </p>
        </section>
      </div>
    </article>
  );
}
