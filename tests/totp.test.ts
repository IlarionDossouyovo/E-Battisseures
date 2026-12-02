import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, hotp, totp, verifyTotp } from "@/lib/totp";

const RFC_SECRET = base32Encode(Buffer.from("12345678901234567890"));

describe("TOTP (RFC 6238, SHA-1)", () => {
  it("retrouve les vecteurs de test officiels en 8 chiffres", () => {
    expect(hotp(RFC_SECRET, 1, 8)).toBe("94287082");
    expect(hotp(RFC_SECRET, 37037036, 8)).toBe("07081804");
  });

  it("produit un code à 6 chiffres stable sur le pas de 30 s", () => {
    const at = new Date(59_000);
    expect(totp(RFC_SECRET, at)).toBe("287082");
    expect(totp(RFC_SECRET, new Date(60_000))).toBe("359152");
  });

  it("accepte une dérive d'un pas et refuse un code invalide", () => {
    const at = new Date(59_000);
    expect(verifyTotp(RFC_SECRET, "287082", at)).toBe(true);
    expect(verifyTotp(RFC_SECRET, "359152", at)).toBe(true);
    expect(verifyTotp(RFC_SECRET, "000000", at)).toBe(false);
    expect(verifyTotp(RFC_SECRET, "abc", at)).toBe(false);
  });

  it("encode et décode le base32 sans perte", () => {
    const payload = Buffer.from("E-Bâtisseurs by ELECTRON");
    expect(base32Decode(base32Encode(payload)).toString("utf8")).toBe(payload.toString("utf8"));
  });
});
