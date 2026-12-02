import { requirePrincipal, forbiddenResponse, requestMeta } from "@/lib/auth-context";
import { ingestDocument } from "@/lib/documents";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const principal = await requirePrincipal();
    if (!rateLimit(`upload:${principal.id}`, 20, 60 * 60_000).ok) return noStore({ error: "Quota de téléversement atteint" }, 429);

    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return noStore({ error: "Fichier requis" }, 400);

    const result = await ingestDocument({
      userId: principal.id,
      file,
      projectId: typeof form?.get("projectId") === "string" ? String(form.get("projectId")) : null,
    });
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "DOCUMENT_ANALYZED",
      entity: "Document",
      entityId: result.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
      metadata: { filename: result.filename, confidence: result.confidence, requiresHumanValidation: result.requiresHumanValidation },
    });
    return noStore(result, 201);
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
