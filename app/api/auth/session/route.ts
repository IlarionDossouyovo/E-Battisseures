import { NextResponse } from "next/server";
import { getPrincipal } from "@/lib/auth-context";
import { permissionsFor } from "@/lib/rbac";
import { hasFreshStepUp } from "@/lib/session";
import { agentsEnabled } from "@/lib/settings";

export async function GET() {
  const principal = await getPrincipal();
  if (!principal) return NextResponse.json({ authenticated: false });
  return NextResponse.json({
    authenticated: true,
    user: {
      id: principal.id,
      email: principal.email,
      name: principal.name,
      role: principal.role,
      permissions: permissionsFor(principal.role),
      stepUpFresh: hasFreshStepUp(principal),
      agentsEnabled: principal.role === "FOUNDER" ? await agentsEnabled() : undefined,
    },
  });
}
