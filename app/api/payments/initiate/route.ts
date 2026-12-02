import { z } from "zod";
import { initiatePayment } from "@/lib/payments";
import { appendAudit } from "@/lib/audit";
import { getPrincipal, requestMeta } from "@/lib/auth-context";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({
  orderId: z.string().min(1),
  method: z.enum(["MOBILE_MONEY", "CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY", "INSTALLMENT"]),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Requête invalide" }, 400);
    const principal = await getPrincipal();
    const result = await initiatePayment(parsed.data);
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal?.id ?? null,
      actorRole: principal?.role ?? "ANONYME",
      action: "PAYMENT_INITIATED",
      entity: "Payment",
      entityId: result.payment.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
      metadata: { orderId: parsed.data.orderId, amountXof: result.payment.amountXof, provider: result.payment.provider },
    });
    return noStore({ paymentId: result.payment.id, checkoutUrl: result.checkoutUrl, alreadyPaid: result.alreadyPaid });
  } catch (error) {
    return errorResponse(error);
  }
}
