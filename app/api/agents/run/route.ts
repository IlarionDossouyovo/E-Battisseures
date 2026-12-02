import { z } from "zod";
import { requireFounder, requestMeta, forbiddenResponse } from "@/lib/auth-context";
import { runAgent } from "@/lib/agents/runtime";
import { errorResponse, noStore } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  message: z.string().min(1).max(4000),
  agentKey: z.string().max(60).optional(),
});

export async function POST(request: Request) {
  try {
    const principal = await requireFounder();
    if (!rateLimit(`agent:${principal.id}`, 30, 60_000).ok) return noStore({ error: "Trop de requêtes agent" }, 429);

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Requête invalide" }, 400);

    const meta = await requestMeta();
    const result = await runAgent({
      principal,
      message: parsed.data.message,
      agentKey: parsed.data.agentKey,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    return noStore(result);
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
