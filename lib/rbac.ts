import type { Role } from "@prisma/client";

export type Permission =
  | "catalog:read"
  | "catalog:write"
  | "orders:read"
  | "orders:write"
  | "erp:read"
  | "erp:write"
  | "users:manage"
  | "audit:read"
  | "approvals:decide"
  | "killswitch:toggle"
  | "agents:access"
  | "agents:configure";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  FOUNDER: [
    "catalog:read",
    "catalog:write",
    "orders:read",
    "orders:write",
    "erp:read",
    "erp:write",
    "users:manage",
    "audit:read",
    "approvals:decide",
    "killswitch:toggle",
    "agents:access",
    "agents:configure",
  ],
  ADMIN: ["catalog:read", "catalog:write", "orders:read", "orders:write", "erp:read", "erp:write", "users:manage"],
  MANAGER: ["catalog:read", "catalog:write", "orders:read", "orders:write", "erp:read"],
  SALES: ["catalog:read", "orders:read", "orders:write"],
  WAREHOUSE: ["catalog:read", "orders:read", "erp:read", "erp:write"],
  DRIVER: ["orders:read"],
  ACCOUNTANT: ["orders:read", "erp:read", "erp:write"],
  SUPPORT: ["catalog:read", "orders:read"],
  SUPPLIER: ["catalog:read"],
  CLIENT_PRO: ["catalog:read", "orders:read", "orders:write"],
  CLIENT_PARTICULIER: ["catalog:read", "orders:read", "orders:write"],
};

/** Refus par défaut : toute permission absente de la matrice est refusée. */
export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function permissionsFor(role: Role): Permission[] {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

export class AccessDeniedError extends Error {
  readonly status = 403;
  constructor(
    message = "Accès refusé",
    readonly code: "NOT_AUTHENTICATED" | "NOT_FOUNDER" | "AGENTS_DISABLED" | "STEP_UP_REQUIRED" = "NOT_FOUNDER",
  ) {
    super(message);
    this.name = "AccessDeniedError";
  }
}

export type Principal = { id: string; role: Role; email: string };

/**
 * Domaine agents AIs 360 : un seul principal humain autorisé, le fondateur.
 * Aucune autre rôle (admin compris) ne peut y accéder, même authentifié.
 */
export function assertFounder(principal: Principal | null | undefined): asserts principal is Principal {
  if (!principal) throw new AccessDeniedError("Authentification requise", "NOT_AUTHENTICATED");
  if (principal.role !== "FOUNDER") throw new AccessDeniedError("Domaine réservé au fondateur", "NOT_FOUNDER");
}

export const AGENT_DOMAIN_PREFIXES = ["/tour-de-controle", "/api/agents", "/api/approvals", "/api/audit"];

export function isAgentDomainPath(pathname: string): boolean {
  return AGENT_DOMAIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
