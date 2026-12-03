import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { getClientDashboard, getStaffDashboard, isStaffRole } from "@/lib/dashboard";
import { ClientOverview } from "@/components/dashboard/client-overview";
import { StaffOverview } from "@/components/dashboard/staff-overview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tableau de bord", robots: { index: false, follow: false } };

export default async function EspacePage({ searchParams }: { searchParams: Promise<{ acces?: string }> }) {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace");
  const params = await searchParams;

  return (
    <>
      {params.acces === "refuse" && (
        <div className="container-ebat pt-4">
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>
            Accès refusé : le domaine AIs 360 est réservé au fondateur. La tentative a été journalisée.
          </div>
        </div>
      )}
      {isStaffRole(principal.role)
        ? <StaffOverview data={await getStaffDashboard(principal.id, principal.role)} role={principal.role} name={principal.name} />
        : <ClientOverview data={await getClientDashboard(principal.id)} />}
    </>
  );
}
