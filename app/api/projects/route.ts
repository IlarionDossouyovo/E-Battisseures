import { z } from "zod";
import { db } from "@/lib/db";
import { requirePrincipal, forbiddenResponse } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({
  name: z.string().min(2).max(120),
  city: z.string().max(80).optional(),
  address: z.string().max(200).optional(),
  budgetXof: z.number().int().min(0).max(2_000_000_000).optional(),
  description: z.string().max(2000).optional(),
});

export async function GET() {
  try {
    const principal = await requirePrincipal();
    const projects = await db.project.findMany({
      where: { userId: principal.id },
      include: { metres: true, _count: { select: { orders: true, documents: true } } },
      orderBy: { createdAt: "desc" },
    });
    return noStore({ projects });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const principal = await requirePrincipal();
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Données du projet invalides" }, 400);
    const project = await db.project.create({
      data: {
        name: parsed.data.name,
        city: parsed.data.city ?? null,
        address: parsed.data.address ?? null,
        budgetXof: parsed.data.budgetXof ?? 0,
        description: parsed.data.description ?? null,
        userId: principal.id,
        status: "ACTIVE",
      },
    });
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "PROJECT_CREATED",
      entity: "Project",
      entityId: project.id,
    });
    return noStore(project, 201);
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
