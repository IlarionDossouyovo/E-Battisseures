import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPrincipal } from "@/lib/auth-context";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { roleLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Équipe", robots: { index: false, follow: false } };

export default async function TeamPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/connexion?next=/espace/equipe");
  if (!can(principal.role, "users:manage")) redirect("/espace");

  const users = await db.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, phone: true, role: true, city: true, lastLoginAt: true, createdAt: true, organisation: { select: { name: true } } },
  });

  const counts = users.reduce<Record<string, number>>((acc, user) => {
    acc[user.role] = (acc[user.role] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="container-ebat py-8">
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Administration</p>
        <h1 className="display mt-1 text-[30px]">Équipe & comptes</h1>
        <p className="mt-1 text-sm muted">{users.length} comptes · rôles, accès et dernière connexion</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {Object.entries(counts).map(([role, count]) => (
          <span key={role} className="badge">{roleLabel(role)} · {count}</span>
        ))}
      </div>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data">
            <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Organisation</th><th>Ville</th><th>Dernière connexion</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="font-medium">{user.name}</td>
                  <td className="text-[11.5px]">{user.email}</td>
                  <td><span className="badge badge-accent">{roleLabel(user.role)}</span></td>
                  <td className="text-[11.5px] faint">{user.organisation?.name ?? "—"}</td>
                  <td className="text-[11.5px] faint">{user.city ?? "—"}</td>
                  <td className="text-[11.5px] faint">{user.lastLoginAt?.toLocaleString("fr-FR") ?? "Jamais"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
