import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({ status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"]) });
const ALLOWED = ["FOUNDER", "ADMIN", "MANAGER", "SALES", "WAREHOUSE", "DRIVER"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requirePrincipal();
    if (!ALLOWED.includes(principal.role)) return noStore({ error: "Accès refusé" }, 403);
    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Statut invalide" }, 400);

    const order = await db.order.findUnique({ where: { id }, include: { delivery: true } });
    if (!order) return noStore({ error: "Commande introuvable" }, 404);
    if (principal.role === "DRIVER" && order.delivery?.driverId !== principal.id) {
      return noStore({ error: "Cette commande n'est pas dans votre tournée" }, 403);
    }

    const status = parsed.data.status;
    const updated = await db.$transaction(async (tx) => {
      const next = await tx.order.update({
        where: { id },
        data: {
          status,
          ...(status === "CONFIRMED" ? { confirmedAt: new Date() } : {}),
          ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
        },
      });
      if (order.delivery) {
        const deliveryStatus = status === "DELIVERED" ? "DELIVERED" : status === "SHIPPED" ? "IN_TRANSIT" : status === "PREPARING" ? "LOADING" : status === "CANCELLED" ? "FAILED" : undefined;
        if (deliveryStatus) {
          await tx.delivery.update({ where: { id: order.delivery.id }, data: { status: deliveryStatus, ...(deliveryStatus === "DELIVERED" ? { deliveredAt: new Date() } : {}) } });
        }
      }
      return next;
    });

    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "ORDER_STATUS_CHANGED",
      entity: "Order",
      entityId: id,
      metadata: { before: order.status, after: updated.status },
    });
    return noStore({ order: updated });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
