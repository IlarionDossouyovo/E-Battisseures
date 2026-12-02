import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const principal = await requirePrincipal();
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Avis invalide" }, 400);

    const purchased = await db.orderLine.findFirst({
      where: {
        productId: parsed.data.productId,
        order: { userId: principal.id, status: "DELIVERED" },
      },
    });

    const review = await db.review.upsert({
      where: { productId_userId: { productId: parsed.data.productId, userId: principal.id } },
      create: {
        productId: parsed.data.productId,
        userId: principal.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment ?? null,
        verified: Boolean(purchased),
      },
      update: { rating: parsed.data.rating, comment: parsed.data.comment ?? null },
    });
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "REVIEW_SUBMITTED",
      entity: "Review",
      entityId: review.id,
      metadata: { verified: review.verified, rating: review.rating },
    });
    return noStore({ review }, 201);
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
