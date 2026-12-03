import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { dashboardSections } from "@/lib/dashboard";
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs";

export const metadata: Metadata = { title: "Tableau de bord", robots: { index: false, follow: false } };

export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace");

  return (
    <>
      <div className="container-ebat pt-6">
        <DashboardTabs sections={dashboardSections(principal.role)} />
      </div>
      {children}
    </>
  );
}
