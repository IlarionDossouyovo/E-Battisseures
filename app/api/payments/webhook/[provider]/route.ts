import { handlePaymentWebhook } from "@/lib/payments";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  try {
    const { provider } = await context.params;
    const rawBody = await request.text();
    if (rawBody.length > 100_000) return noStore({ error: "Charge utile trop volumineuse" }, 413);
    const signature =
      request.headers.get("x-ebat-signature") ??
      request.headers.get("x-kkiapay-signature") ??
      request.headers.get("x-fedapay-signature");
    const result = await handlePaymentWebhook(provider, rawBody, signature);
    await appendAudit({
      actorRole: "SYSTEME",
      action: "PAYMENT_WEBHOOK",
      entity: "Payment",
      metadata: { provider, ...result },
      severity: result.processed ? "INFO" : "WARNING",
    });
    return noStore(result);
  } catch (error) {
    return errorResponse(error);
  }
}
