import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({ status: z.enum(["DRAFT", "ISSUED", "PARTIALLY_PAID", "PAID", "VOID"]) });
const ALLOWED = ["FOUNDER", "ADMIN", "MANAGER", "ACCOUNTANT"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requirePrincipal();
    if (!ALLOWED.includes(principal.role)) return noStore({ error: "Accès refusé" }, 403);
    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Statut invalide" }, 400);

    const invoice = await db.invoice.findUnique({ where: { id } });
    if (!invoice) return noStore({ error: "Facture introuvable" }, 404);

    const updated = await db.invoice.update({
      where: { id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.status === "PAID" ? { paidAt: new Date() } : {}),
        ...(parsed.data.status === "ISSUED" && !invoice.issuedAt ? { issuedAt: new Date() } : {}),
      },
    });

    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "INVOICE_STATUS_CHANGED",
      entity: "Invoice",
      entityId: id,
      metadata: { before: invoice.status, after: updated.status },
    });
    return noStore({ invoice: updated });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
