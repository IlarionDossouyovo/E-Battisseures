import { describe, expect, it } from "vitest";
import { qrSvg } from "@/lib/qr";

describe("QR code d'installation", () => {
  it("génère un SVG autonome pour l'URL d'installation", async () => {
    const svg = await qrSvg("https://example.com/installer?source=qr");
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg.length).toBeGreaterThan(500);
  });
});
