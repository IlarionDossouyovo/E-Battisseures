import { describe, expect, it } from "vitest";
import { canonicalJson } from "@/lib/audit";
import { sha256Hex } from "@/lib/crypto";

describe("Chaîne d'audit", () => {
  it("produit un JSON indépendant de l'ordre des clés", () => {
    const a = canonicalJson({ totalXof: 86376, lines: 1, nested: { b: 2, a: 1 } });
    const b = canonicalJson({ nested: { a: 1, b: 2 }, lines: 1, totalXof: 86376 });
    expect(a).toBe(b);
    expect(a).toBe('{"lines":1,"nested":{"a":1,"b":2},"totalXof":86376}');
  });

  it("conserve les tableaux et les valeurs primitives", () => {
    expect(canonicalJson({ tools: ["stock_alerts", "catalog_search"], ok: true })).toBe(
      '{"ok":true,"tools":["stock_alerts","catalog_search"]}',
    );
  });

  it("chaîne correctement deux entrées", () => {
    const first = sha256Hex(`GENESIS|${canonicalJson({ action: "A" })}`);
    const second = sha256Hex(`${first}|${canonicalJson({ action: "B" })}`);
    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(second).toMatch(/^[a-f0-9]{64}$/);
    expect(second).not.toBe(first);
  });
});
