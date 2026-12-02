import { z } from "zod";
import { requireFounderStepUp, requestMeta, forbiddenResponse } from "@/lib/auth-context";
import { decideApproval } from "@/lib/agents/runtime";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  comment: z.string().max(500).optional(),
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requireFounderStepUp();
    const { id } = await context.params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Décision invalide" }, 400);

    const meta = await requestMeta();
    const result = await decideApproval({
      approvalId: id,
      principal,
      decision: parsed.data.decision,
      comment: parsed.data.comment,
      ip: meta.ip,
    });
    return noStore(result);
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
