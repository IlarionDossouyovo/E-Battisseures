import { describe, expect, it } from "vitest";
import { AccessDeniedError, assertFounder, can, permissionsFor } from "@/lib/rbac";

describe("Matrice de permissions", () => {
  it("réserve le domaine agents au fondateur", () => {
    expect(can("FOUNDER", "agents:access")).toBe(true);
    expect(can("ADMIN", "agents:access")).toBe(false);
    expect(can("CLIENT_PRO", "agents:access")).toBe(false);
    expect(can(null, "agents:access")).toBe(false);
  });

  it("refuse par défaut toute permission inconnue du rôle", () => {
    expect(can("DRIVER", "erp:write")).toBe(false);
    expect(can("SALES", "catalog:write")).toBe(false);
    expect(permissionsFor("SUPPORT")).toEqual(["catalog:read", "orders:read"]);
  });

  it("lève une erreur explicite pour un non-fondateur", () => {
    expect(() => assertFounder({ id: "1", role: "ADMIN", email: "a@b.c" })).toThrow(AccessDeniedError);
    expect(() => assertFounder({ id: "1", role: "FOUNDER", email: "a@b.c" })).not.toThrow();
  });
});
