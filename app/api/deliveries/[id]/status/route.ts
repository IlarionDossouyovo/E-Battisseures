import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({ status: z.enum(["PLANNED", "LOADING", "IN_TRANSIT", "DELIVERED", "FAILED"]) });
const ALLOWED = ["FOUNDER", "ADMIN", "MANAGER", "WAREHOUSE", "DRIVER"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requirePrincipal();
    if (!ALLOWED.includes(principal.role)) return noStore({ error: "Accès refusé" }, 403);
    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Statut invalide" }, 400);

    const delivery = await db.delivery.findUnique({ where: { id } });
    if (!delivery) return noStore({ error: "Livraison introuvable" }, 404);
    if (principal.role === "DRIVER" && delivery.driverId !== principal.id) {
      return noStore({ error: "Cette livraison ne vous est pas affectée" }, 403);
    }

    const status = parsed.data.status;
    const updated = await db.$transaction(async (tx) => {
      const next = await tx.delivery.update({
        where: { id },
        data: { status, ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}) },
      });
      const orderStatus = status === "DELIVERED" ? "DELIVERED" : status === "IN_TRANSIT" ? "SHIPPED" : status === "LOADING" ? "PREPARING" : undefined;
      if (orderStatus) {
        await tx.order.update({ where: { id: delivery.orderId }, data: { status: orderStatus, ...(orderStatus === "DELIVERED" ? { deliveredAt: new Date() } : {}) } });
      }
      return next;
    });

    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "DELIVERY_STATUS_CHANGED",
      entity: "Delivery",
      entityId: id,
      metadata: { before: delivery.status, after: updated.status },
    });
    return noStore({ delivery: updated });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
