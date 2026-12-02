import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { hmacHex } from "@/lib/crypto";
import { handlePaymentWebhook } from "@/lib/payments";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ idempotencyKey: z.string().min(1).max(200) });

/** Simulateur de paiement : disponible uniquement quand PAYMENT_PROVIDER=mock. */
export async function POST(request: Request) {
  try {
    if (env.paymentProvider !== "mock") return noStore({ error: "Simulateur désactivé" }, 404);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
    if (!rateLimit(`mockpay:${ip}`, 20, 10 * 60_000).ok) return noStore({ error: "Trop de tentatives" }, 429);

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Requête invalide" }, 400);

    const payment = await db.payment.findUnique({ where: { idempotencyKey: parsed.data.idempotencyKey } });
    if (!payment) return noStore({ error: "Paiement introuvable" }, 404);
    if (payment.status === "PAID") return noStore({ paid: true, orderId: payment.orderId, idempotent: true });

    const body = JSON.stringify({
      eventId: `mock-${payment.id}`,
      providerRef: payment.providerRef,
      amountXof: payment.amountXof,
      status: "PAID",
    });
    const signature = hmacHex(env.authSecret, body);
    const result = await handlePaymentWebhook("mock", body, signature);
    await appendAudit({
      actorRole: "SYSTEME",
      action: "PAYMENT_MOCK_CONFIRMED",
      entity: "Payment",
      entityId: payment.id,
      ip,
      severity: "WARNING",
      metadata: result,
    });
    return noStore({ paid: true, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}
