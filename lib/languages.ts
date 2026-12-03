export type Language = { code: string; label: string };

export const LANGUAGES: Language[] = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "nl", label: "Nederlands" },
  { code: "ar", label: "العربية" },
  { code: "zh-CN", label: "中文" },
  { code: "hi", label: "हिन्दी" },
  { code: "ru", label: "Русский" },
  { code: "tr", label: "Türkçe" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "id", label: "Bahasa Indonesia" },
];

export const SUPPORTED_LANGUAGES = new Set(LANGUAGES.map((language) => language.code));

const COUNTRY_LANGUAGE: Record<string, string> = {
  BJ: "fr", TG: "fr", BF: "fr", NE: "fr", CI: "fr", SN: "fr", ML: "fr", CM: "fr", GA: "fr",
  CD: "fr", CG: "fr", MG: "fr", RW: "fr", BI: "fr", DJ: "fr", KM: "fr", TD: "fr", CF: "fr",
  GN: "fr", MR: "ar", MA: "ar", DZ: "ar", TN: "ar", LY: "ar", EG: "ar", SA: "ar", AE: "ar",
  QA: "ar", KW: "ar", BH: "ar", OM: "ar", JO: "ar", LB: "ar", IQ: "ar", SY: "ar", YE: "ar",
  NG: "en", GH: "en", KE: "en", ZA: "en", UG: "en", TZ: "en", ZM: "en", ZW: "en", BW: "en",
  NA: "en", MW: "en", SL: "en", LR: "en", GM: "en", SS: "en", ET: "en", ER: "en", SO: "en",
  SD: "ar", US: "en", GB: "en", CA: "en", AU: "en", NZ: "en", IE: "en", SG: "en", PH: "en",
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",
  ES: "es", MX: "es", AR: "es", CO: "es", PE: "es", CL: "es", VE: "es", EC: "es", BO: "es",
  PY: "es", UY: "es", CR: "es", PA: "es", DO: "es", GT: "es", HN: "es", SV: "es", NI: "es", CU: "es",
  DE: "de", AT: "de", CH: "de", IT: "it", SM: "it", VA: "it", NL: "nl", BE: "nl",
  CN: "zh-CN", TW: "zh-CN", HK: "zh-CN", SG_ZH: "zh-CN", IN: "hi", RU: "ru", BY: "ru", KZ: "ru",
  TR: "tr", JP: "ja", KR: "ko", VN: "vi", ID: "id", MY: "id",
};

export function normalizeLanguage(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = value.trim();
  if (SUPPORTED_LANGUAGES.has(cleaned)) return cleaned;
  const base = cleaned.split("-")[0].toLowerCase();
  if (base === "zh") return "zh-CN";
  return SUPPORTED_LANGUAGES.has(base) ? base : null;
}

export function detectLanguage(country: string | null | undefined, acceptLanguage: string | null | undefined): string {
  const byCountry = country ? COUNTRY_LANGUAGE[country.toUpperCase()] : null;
  if (byCountry) return byCountry;

  for (const entry of (acceptLanguage ?? "").split(",")) {
    const candidate = normalizeLanguage(entry.split(";")[0]);
    if (candidate) return candidate;
  }
  return "en";
}
