import { z } from "zod";
import { createOrder } from "@/lib/orders";
import { initiatePayment } from "@/lib/payments";
import { getPrincipal, requestMeta } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(100_000) })).min(1).max(100),
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(6).max(30),
  customerEmail: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().email().optional(),
  ),
  deliveryAddress: z.string().min(5).max(300),
  deliveryCity: z.string().min(2).max(80),
  paymentMethod: z.enum(["MOBILE_MONEY", "CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY", "INSTALLMENT"]),
  notes: z.string().max(1000).optional(),
  quoteToken: z.string().max(100).optional(),
  referralCode: z.string().max(40).optional(),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
    if (!rateLimit(`order:${ip}`, 15, 10 * 60_000).ok) return noStore({ error: "Trop de commandes" }, 429);

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Données de commande invalides", details: parsed.error.flatten() }, 400);

    const principal = await getPrincipal();
    const order = await createOrder({ ...parsed.data, userId: principal?.id ?? null });

    let checkoutUrl: string | null = null;
    if (order.paymentMethod !== "CASH_ON_DELIVERY") {
      const payment = await initiatePayment({ orderId: order.id, method: order.paymentMethod });
      checkoutUrl = payment.checkoutUrl;
    }

    const meta = await requestMeta();
    await appendAudit({
      actorId: principal?.id ?? null,
      actorRole: principal?.role ?? "ANONYME",
      action: "ORDER_CREATED",
      entity: "Order",
      entityId: order.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
      metadata: { totalXof: order.totalXof, method: order.paymentMethod },
    });

    return noStore({ orderId: order.id, number: order.number, totalXof: order.totalXof, checkoutUrl }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
