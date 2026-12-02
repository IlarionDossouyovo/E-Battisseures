import { describe, expect, it } from "vitest";
import { computeTotals, deliveryFeeXof, formatXof, lineTotal, taxAmount } from "@/lib/money";

describe("Calculs monétaires FCFA", () => {
  it("calcule une ligne et la TVA 18 %", () => {
    expect(lineTotal(4_500, 10)).toBe(45_000);
    expect(taxAmount(4_500, 10, 0.18)).toBe(8_100);
  });

  it("agrège sous-total, TVA et total", () => {
    const totals = computeTotals([
      { unitPriceXof: 4_500, quantity: 10, taxRate: 0.18 },
      { unitPriceXof: 12_000, quantity: 2, taxRate: 0.18 },
    ]);
    expect(totals.subtotalXof).toBe(69_000);
    expect(totals.taxXof).toBe(12_420);
    expect(totals.totalXof).toBe(81_420);
  });

  it("offre la livraison au-delà du seuil à Cotonou", () => {
    expect(deliveryFeeXof("Cotonou", 499_999)).toBeGreaterThan(0);
    expect(deliveryFeeXof("Cotonou", 500_000)).toBe(0);
    expect(deliveryFeeXof("Porto-Novo", 900_000)).toBe(0);
  });

  it("formate en francs CFA", () => {
    expect(formatXof(1_234_500)).toContain("1");
    expect(formatXof(1_234_500)).toContain("FCFA");
  });
});
