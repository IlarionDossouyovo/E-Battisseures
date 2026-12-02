import { db } from "./db";
import { env } from "./env";
import { hmacHex, randomToken, safeEqual } from "./crypto";
import { confirmOrderPaid } from "./orders";

export type InitiateResult = { providerRef: string; checkoutUrl: string; raw?: unknown };

export type WebhookEvent = {
  eventId: string;
  providerRef: string;
  amountXof: number;
  status: "PAID" | "FAILED" | "REFUNDED";
  raw: Record<string, unknown>;
};

export class PaymentConfigError extends Error {
  readonly status = 503;
}

export interface PaymentProvider {
  key: string;
  initiate(input: {
    orderId: string;
    amountXof: number;
    customerPhone: string;
    customerName: string;
    idempotencyKey: string;
  }): Promise<InitiateResult>;
  parseWebhook(rawBody: string, signature: string | null): WebhookEvent;
}

const mockProvider: PaymentProvider = {
  key: "mock",
  async initiate({ orderId, amountXof, idempotencyKey }) {
    return {
      providerRef: `MOCK-${randomToken(8)}`,
      checkoutUrl: `/paiement/simulateur?order=${encodeURIComponent(orderId)}&ref=${encodeURIComponent(idempotencyKey)}&amount=${amountXof}`,
    };
  },
  parseWebhook(rawBody, signature) {
    const expected = hmacHex(env.authSecret, rawBody);
    if (!signature || !safeEqual(signature, expected)) throw new PaymentConfigError("Signature de webhook invalide");
    const body = JSON.parse(rawBody) as Record<string, unknown>;
    return {
      eventId: String(body.eventId ?? ""),
      providerRef: String(body.providerRef ?? ""),
      amountXof: Number(body.amountXof ?? 0),
      status: (body.status as WebhookEvent["status"]) ?? "PAID",
      raw: body,
    };
  },
};

const kkiapayProvider: PaymentProvider = {
  key: "kkiapay",
  async initiate({ amountXof, customerPhone, idempotencyKey }) {
    if (!env.kkiapayPublicKey || !env.kkiapayPrivateKey) throw new PaymentConfigError("Clés KKiaPay absentes");
    const res = await fetch("https://api.kkiapay.me/api/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.kkiapayPublicKey,
        "x-private-key": env.kkiapayPrivateKey,
      },
      body: JSON.stringify({ amount: amountXof, phone: customerPhone, reference: idempotencyKey }),
    });
    if (!res.ok) throw new PaymentConfigError(`KKiaPay: ${res.status} ${await res.text()}`);
    const data = (await res.json()) as { transactionId?: string; paymentUrl?: string };
    return {
      providerRef: data.transactionId ?? idempotencyKey,
      checkoutUrl: data.paymentUrl ?? "https://checkout.kkiapay.me",
      raw: data,
    };
  },
  parseWebhook(rawBody, signature) {
    if (!env.kkiapaySecret) throw new PaymentConfigError("Secret webhook KKiaPay absent");
    const expected = hmacHex(env.kkiapaySecret, rawBody);
    if (!signature || !safeEqual(signature, expected)) throw new PaymentConfigError("Signature KKiaPay invalide");
    const body = JSON.parse(rawBody) as Record<string, unknown>;
    return {
      eventId: String(body.event ?? body.transactionId ?? ""),
      providerRef: String(body.transactionId ?? ""),
      amountXof: Number(body.amount ?? 0),
      status: body.status === "SUCCESS" ? "PAID" : "FAILED",
      raw: body,
    };
  },
};

const fedapayProvider: PaymentProvider = {
  key: "fedapay",
  async initiate({ amountXof, customerPhone, customerName, idempotencyKey }) {
    if (!env.fedapaySecretKey) throw new PaymentConfigError("Clé FedaPay absente");
    const res = await fetch("https://api.fedapay.com/v1/transactions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.fedapaySecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: `Commande E-Bâtisseurs ${idempotencyKey}`,
        amount: amountXof,
        currency: { iso: "XOF" },
        customer: { firstname: customerName, phone_number: { number: customerPhone, country: "BJ" } },
      }),
    });
    if (!res.ok) throw new PaymentConfigError(`FedaPay: ${res.status} ${await res.text()}`);
    const data = (await res.json()) as { "v1/transaction"?: { id?: number }; transaction?: { id?: number } };
    const id = data["v1/transaction"]?.id ?? data.transaction?.id;
    return { providerRef: String(id ?? idempotencyKey), checkoutUrl: `https://checkout.fedapay.com/${id ?? ""}`, raw: data };
  },
  parseWebhook(rawBody, signature) {
    if (!env.fedapayWebhookSecret) throw new PaymentConfigError("Secret webhook FedaPay absent");
    const expected = hmacHex(env.fedapayWebhookSecret, rawBody);
    if (!signature || !safeEqual(signature, expected)) throw new PaymentConfigError("Signature FedaPay invalide");
    const body = JSON.parse(rawBody) as Record<string, unknown>;
    return {
      eventId: String(body.id ?? ""),
      providerRef: String((body.entity as { id?: number } | undefined)?.id ?? body.id ?? ""),
      amountXof: Number((body.entity as { amount?: number } | undefined)?.amount ?? 0),
      status: body.name === "transaction.approved" ? "PAID" : "FAILED",
      raw: body,
    };
  },
};

const PROVIDERS: Record<string, PaymentProvider> = {
  mock: mockProvider,
  kkiapay: kkiapayProvider,
  fedapay: fedapayProvider,
};

export function getPaymentProvider(key = env.paymentProvider): PaymentProvider {
  const provider = PROVIDERS[key];
  if (!provider) throw new PaymentConfigError(`Fournisseur de paiement inconnu: ${key}`);
  return provider;
}

export async function initiatePayment(input: {
  orderId: string;
  method: "MOBILE_MONEY" | "CARD" | "BANK_TRANSFER" | "CASH_ON_DELIVERY" | "INSTALLMENT";
  provider?: string;
}) {
  const order = await db.order.findUnique({ where: { id: input.orderId } });
  if (!order) throw new PaymentConfigError("Commande introuvable");
  if (order.status !== "PENDING") throw new PaymentConfigError("Commande déjà traitée");
  if (order.totalXof <= 0) throw new PaymentConfigError("Montant invalide");

  const provider = getPaymentProvider(input.provider);
  const idempotencyKey = `order:${order.id}:${provider.key}`;
  const existing = await db.payment.findUnique({ where: { idempotencyKey } });
  if (existing && existing.status === "PAID") return { payment: existing, checkoutUrl: null, alreadyPaid: true };

  const result = await provider.initiate({
    orderId: order.id,
    amountXof: order.totalXof,
    customerPhone: order.customerPhone,
    customerName: order.customerName,
    idempotencyKey,
  });

  const payment = await db.payment.upsert({
    where: { idempotencyKey },
    create: {
      orderId: order.id,
      provider: provider.key,
      providerRef: result.providerRef,
      method: input.method,
      amountXof: order.totalXof,
      status: "PENDING",
      idempotencyKey,
      payload: (result.raw ?? {}) as object,
    },
    update: {
      providerRef: result.providerRef,
      method: input.method,
      amountXof: order.totalXof,
      payload: (result.raw ?? {}) as object,
    },
  });
  return { payment, checkoutUrl: result.checkoutUrl, alreadyPaid: false };
}

/** Traitement idempotent d'un webhook : la signature est vérifiée avant toute écriture. */
export async function handlePaymentWebhook(providerKey: string, rawBody: string, signature: string | null) {
  const provider = getPaymentProvider(providerKey);
  const event = provider.parseWebhook(rawBody, signature);
  if (event.status !== "PAID") {
    return { processed: false, reason: `statut ${event.status}` };
  }

  const payment = await db.payment.findFirst({
    where: { provider: provider.key, OR: [{ providerRef: event.providerRef }, { idempotencyKey: event.providerRef }] },
  });
  if (!payment) return { processed: false, reason: "paiement inconnu" };
  if (payment.status === "PAID") return { processed: true, idempotent: true, orderId: payment.orderId };
  if (event.amountXof && event.amountXof !== payment.amountXof) {
    throw new PaymentConfigError("Montant du webhook différent du montant attendu");
  }

  await confirmOrderPaid(payment.orderId, payment.id);
  return { processed: true, idempotent: false, orderId: payment.orderId };
}
