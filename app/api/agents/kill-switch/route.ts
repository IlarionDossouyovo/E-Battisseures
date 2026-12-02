import { z } from "zod";
import { requireFounderStepUp, requestMeta, forbiddenResponse } from "@/lib/auth-context";
import { setAgentsEnabled } from "@/lib/settings";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";

const schema = z.object({ enabled: z.boolean() });

export async function POST(request: Request) {
  try {
    const principal = await requireFounderStepUp();
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Requête invalide" }, 400);

    await setAgentsEnabled(parsed.data.enabled, principal.id);
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: parsed.data.enabled ? "KILL_SWITCH_OFF" : "KILL_SWITCH_ON",
      entity: "Setting",
      entityId: "agents_enabled",
      ip: meta.ip,
      userAgent: meta.userAgent,
      severity: "CRITICAL",
      metadata: { enabled: parsed.data.enabled },
    });
    return noStore({ enabled: parsed.data.enabled });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
