import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { db } from "@/lib/db";
import { isStaffRole } from "@/lib/dashboard";
import { formatXof } from "@/lib/money";
import { projectStatusLabel } from "@/lib/labels";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mes projets", robots: { index: false, follow: false } };

export default async function ProjectsDashboardPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/projets");
  if (isStaffRole(principal.role)) redirect("/espace");

  const projects = await db.project.findMany({
    where: { userId: principal.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { metres: true, documents: true, orders: true } } },
  });

  return (
    <div className="container-ebat py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Chantiers</p>
          <h1 className="display mt-1 text-[30px]">Mes projets</h1>
          <p className="mt-1 text-sm muted">{projects.length} projet(s) · métrés, documents et commandes liés</p>
        </div>
        <Link href="/estimation" className="btn btn-primary btn-sm"><Icon name="doc" size={14} /> Nouvelle analyse</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <div key={project.id} className="surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">{project.name}</h2>
                <p className="mt-1 text-xs faint">{project.city ?? "Ville non renseignée"} · {project.address ?? "adresse à préciser"}</p>
              </div>
              <span className="badge badge-accent shrink-0">{projectStatusLabel(project.status)}</span>
            </div>
            <p className="mt-3 text-sm font-semibold">{formatXof(project.budgetXof)}</p>
            <p className="text-[11px] faint">budget estimé</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border p-2" style={{ background: "var(--bg-elevated)" }}><p className="text-sm font-semibold">{project._count.metres}</p><p className="text-[9px] uppercase tracking-wider faint">métrés</p></div>
              <div className="rounded-lg border p-2" style={{ background: "var(--bg-elevated)" }}><p className="text-sm font-semibold">{project._count.documents}</p><p className="text-[9px] uppercase tracking-wider faint">documents</p></div>
              <div className="rounded-lg border p-2" style={{ background: "var(--bg-elevated)" }}><p className="text-sm font-semibold">{project._count.orders}</p><p className="text-[9px] uppercase tracking-wider faint">commandes</p></div>
            </div>
            {project.description && <p className="mt-3 line-clamp-2 text-[11.5px] muted">{project.description}</p>}
            <Link href={`/estimation?projet=${project.id}`} className="btn btn-ghost btn-sm mt-4 w-full">Ajouter un document</Link>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="surface p-8 text-center md:col-span-2 xl:col-span-3">
            <Icon name="briefcase" size={30} style={{ color: "var(--accent)" }} />
            <p className="mt-3 text-sm font-semibold">Aucun projet chantier</p>
            <p className="mt-1 text-xs muted">Créez un projet en analysant un plan, une photo ou un devis fournisseur.</p>
            <Link href="/estimation" className="btn btn-primary mt-4">Créer mon premier projet</Link>
          </div>
        )}
      </div>
    </div>
  );
}
