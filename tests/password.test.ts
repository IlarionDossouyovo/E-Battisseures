import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../lib/password";

describe("password hashing", () => {
  it("accepts the correct password", async () => {
    const hash = await hashPassword("E-Battisseures@100%");
    expect(hash.startsWith("scrypt$")).toBe(true);
    await expect(verifyPassword("E-Battisseures@100%", hash)).resolves.toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("mot-de-passe-solide");
    await expect(verifyPassword("mot-de-passe-faible", hash)).resolves.toBe(false);
  });

  it("rejects missing or malformed hashes", async () => {
    await expect(verifyPassword("secret", null)).resolves.toBe(false);
    await expect(verifyPassword("secret", "bcrypt$invalid")).resolves.toBe(false);
    await expect(verifyPassword("secret", "scrypt$x$8$1$c2FsdA==$aGFzaA==")).resolves.toBe(false);
  });

  it("generates a unique salt per hash", async () => {
    const [first, second] = await Promise.all([hashPassword("same-password"), hashPassword("same-password")]);
    expect(first).not.toBe(second);
    await expect(verifyPassword("same-password", first)).resolves.toBe(true);
    await expect(verifyPassword("same-password", second)).resolves.toBe(true);
  });
});
