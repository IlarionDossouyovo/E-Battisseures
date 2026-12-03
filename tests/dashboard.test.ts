import { describe, expect, it } from "vitest";
import { dashboardSections, isStaffRole } from "../lib/dashboard";

describe("dashboard sections", () => {
  it("gives clients their own space", () => {
    const sections = dashboardSections("CLIENT_PARTICULIER");
    expect(sections.map((section) => section.href)).toEqual(["/espace", "/espace/commandes", "/espace/devis", "/espace/projets"]);
    expect(isStaffRole("CLIENT_PARTICULIER")).toBe(false);
  });

  it("keeps suppliers out of the internal staff space", () => {
    expect(isStaffRole("SUPPLIER")).toBe(false);
    expect(dashboardSections("SUPPLIER").map((section) => section.href)).not.toContain("/espace/operations");
  });

  it("adds operations and finance for staff", () => {
    const sections = dashboardSections("ACCOUNTANT").map((section) => section.href);
    expect(sections).toContain("/espace/operations");
    expect(sections).toContain("/espace/finance");
    expect(sections).not.toContain("/espace/equipe");
  });

  it("only exposes team management to admins and founders", () => {
    expect(dashboardSections("ADMIN").map((section) => section.href)).toContain("/espace/equipe");
    expect(dashboardSections("FOUNDER").map((section) => section.href)).toContain("/espace/equipe");
    expect(dashboardSections("SALES").map((section) => section.href)).not.toContain("/espace/equipe");
  });
});
