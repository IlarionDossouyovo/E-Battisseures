import { describe, expect, it } from "vitest";
import { AGENT_DEFINITIONS, assertToolAllowed, findAgentDefinition, routeToAgent } from "@/lib/agents/registry";
import { TOOLS } from "@/lib/agents/tools";

describe("Configuration des agents AIs 360", () => {
  it("déclare les 11 agents du cahier des charges", () => {
    expect(AGENT_DEFINITIONS).toHaveLength(11);
    expect(new Set(AGENT_DEFINITIONS.map((a) => a.key)).size).toBe(11);
  });

  it("donne à chaque agent des outils réels, un budget et une autonomie", () => {
    for (const agent of AGENT_DEFINITIONS) {
      expect(agent.tools.length, agent.key).toBeGreaterThan(0);
      expect(agent.monthlyBudgetXof, agent.key).toBeGreaterThan(0);
      expect(agent.mission.length, agent.key).toBeGreaterThan(15);
      expect(agent.keywords.length, agent.key).toBeGreaterThan(2);
      expect(["N0", "N1", "N2", "N3"], agent.key).toContain(agent.maxAutonomy);
      for (const tool of agent.tools) {
        expect(TOOLS[tool], `${agent.key} → ${tool}`).toBeDefined();
      }
    }
  });

  it("refuse tout outil hors liste blanche", () => {
    const finance = findAgentDefinition("finance_compta");
    expect(finance).toBeDefined();
    expect(() => assertToolAllowed(finance!, "publish_marketing_post")).toThrow();
    expect(() => assertToolAllowed(finance!, "cash_position")).not.toThrow();
  });

  it("route les intentions vers le bon métier", () => {
    expect(routeToAgent("rupture de ciment au dépôt").key).toBe("achats_stock");
    expect(routeToAgent("point sur la trésorerie et les impayés").key).toBe("finance_compta");
    expect(routeToAgent("prépare une tournée de livraison").key).toBe("logistique");
    expect(routeToAgent("bonjour, fais le point").key).toBe("orchestrateur");
  });
});
