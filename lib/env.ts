const bool = (v: string | undefined, fallback = false) =>
  v === undefined ? fallback : ["1", "true", "yes", "on"].includes(v.toLowerCase());

const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const cleanPhone = (value: string | undefined, fallback: string) => {
  const trimmed = value?.trim();
  return !trimmed || trimmed.replace(/\D/g, "").includes("900000") ? fallback : trimmed;
};

const whatsappRaw = (process.env.WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const whatsappNumber = whatsappRaw.includes("900000") ? "" : whatsappRaw;
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const configuredAppUrl = process.env.APP_URL?.trim();
const appUrl = configuredAppUrl && !configuredAppUrl.includes("localhost")
  ? configuredAppUrl
  : vercelUrl ? `https://${vercelUrl}` : configuredAppUrl || "http://localhost:3000";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  appUrl,
  databaseUrl: process.env.DATABASE_URL ?? "",
  authSecret: process.env.AUTH_SECRET ?? "",
  totpEncryptionKey: process.env.TOTP_ENCRYPTION_KEY ?? "",
  sessionTtlMinutes: num(process.env.SESSION_TTL_MINUTES, 30),
  stepUpTtlMinutes: num(process.env.STEP_UP_TTL_MINUTES, 5),
  founderEmail: (process.env.FOUNDER_EMAIL ?? "fondateur@electron.bj").toLowerCase(),
  founderName: process.env.FOUNDER_NAME ?? "DOSSOU-YOVO ATTIOGBE Yélian Auguste Ilarion",
  founderPhone: cleanPhone(process.env.FOUNDER_PHONE, "+229 01 97700347"),
  secondaryPhone: cleanPhone(process.env.SECONDARY_PHONE, "+229 01 41166314"),
  founderTotpSecret: process.env.FOUNDER_TOTP_SECRET ?? "",
  webauthnRpId: process.env.WEBAUTHN_RP_ID ?? "localhost",
  webauthnRpName: process.env.WEBAUTHN_RP_NAME ?? "E-Bâtisseurs by ELECTRON",
  webauthnOrigin: process.env.WEBAUTHN_ORIGIN ?? "http://localhost:3000",
  aiProvider: (process.env.AI_PROVIDER ?? "mock").toLowerCase(),
  googleAiKey: process.env.GOOGLE_AI_API_KEY ?? "",
  googleAiModel: process.env.GOOGLE_AI_MODEL ?? "gemini-2.5-flash",
  openaiKey: process.env.OPENAI_API_KEY ?? "",
  openaiBaseUrl: process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
  openaiModel: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
  aiMonthlyBudgetXof: num(process.env.AI_MONTHLY_BUDGET_XOF, 150000),
  paymentProvider: (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase(),
  kkiapayPublicKey: process.env.KKIAPAY_PUBLIC_KEY ?? "",
  kkiapayPrivateKey: process.env.KKIAPAY_PRIVATE_KEY ?? "",
  kkiapaySecret: process.env.KKIAPAY_SECRET ?? "",
  fedapaySecretKey: process.env.FEDAPAY_SECRET_KEY ?? "",
  fedapayWebhookSecret: process.env.FEDAPAY_WEBHOOK_SECRET ?? "",
  brevoApiKey: process.env.BREVO_API_KEY ?? "",
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL ?? "no-reply@electron.bj",
  whatsappNumber: whatsappNumber || "2290197700347",
  whatsappConfigured: true,
  storageDir: process.env.STORAGE_DIR ?? "./storage",
  maxUploadMb: num(process.env.MAX_UPLOAD_MB, 15),
  demoMode: bool(process.env.DEMO_MODE, process.env.NODE_ENV !== "production"),
} as const;

export function assertProductionConfig() {
  if (env.nodeEnv !== "production") return;
  const missing = [
    ["DATABASE_URL", env.databaseUrl],
    ["AUTH_SECRET", env.authSecret],
    ["TOTP_ENCRYPTION_KEY", env.totpEncryptionKey],
  ]
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) throw new Error(`Configuration de production incomplète: ${missing.join(", ")}`);
}
