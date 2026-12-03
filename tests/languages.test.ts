import { describe, expect, it } from "vitest";
import { detectLanguage, normalizeLanguage, SUPPORTED_LANGUAGES } from "../lib/languages";

describe("language detection", () => {
  it("uses the country first", () => {
    expect(detectLanguage("BJ", "en-US,en;q=0.9")).toBe("fr");
    expect(detectLanguage("NG", "fr-FR")).toBe("en");
    expect(detectLanguage("BR", "fr-FR")).toBe("pt");
    expect(detectLanguage("MA", "fr-FR")).toBe("ar");
  });

  it("falls back to Accept-Language", () => {
    expect(detectLanguage("XX", "es-CO,es;q=0.9,en;q=0.8")).toBe("es");
    expect(detectLanguage("XX", "zh-Hans-CN,zh;q=0.9")).toBe("zh-CN");
    expect(detectLanguage("XX", "ja-JP,ja;q=0.9")).toBe("ja");
  });

  it("defaults to English for unsupported locales", () => {
    expect(detectLanguage("XX", "sw-KE,sw;q=0.9")).toBe("en");
    expect(detectLanguage(null, null)).toBe("en");
  });

  it("normalizes supported and regional codes", () => {
    expect(normalizeLanguage("fr-FR")).toBe("fr");
    expect(normalizeLanguage("pt-BR")).toBe("pt");
    expect(normalizeLanguage("zh")).toBe("zh-CN");
    expect(normalizeLanguage("xx")).toBeNull();
    expect(SUPPORTED_LANGUAGES.has("en")).toBe(true);
  });
});
