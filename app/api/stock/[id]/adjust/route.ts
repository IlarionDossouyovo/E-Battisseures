import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({
  quantity: z.number().int().min(0).max(1_000_000),
  note: z.string().max(300).optional(),
});

const ALLOWED = ["FOUNDER", "ADMIN", "MANAGER", "WAREHOUSE"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requirePrincipal();
    if (!ALLOWED.includes(principal.role)) return noStore({ error: "Accès refusé" }, 403);

    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Quantité invalide" }, 400);

    const stock = await db.stock.findUnique({ where: { id } });
    if (!stock) return noStore({ error: "Stock introuvable" }, 404);

    const updated = await db.$transaction(async (tx) => {
      const next = await tx.stock.update({ where: { id }, data: { quantity: parsed.data.quantity } });
      await tx.stockMovement.create({
        data: {
          productId: stock.productId,
          warehouseId: stock.warehouseId,
          type: "ADJUST",
          quantity: parsed.data.quantity - stock.quantity,
          reference: "AJUSTEMENT-MANUEL",
          note: parsed.data.note ?? null,
          userId: principal.id,
        },
      });
      return next;
    });

    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "STOCK_ADJUSTED",
      entity: "Stock",
      entityId: id,
      metadata: { before: stock.quantity, after: updated.quantity },
    });

    return noStore({ stock: updated });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
