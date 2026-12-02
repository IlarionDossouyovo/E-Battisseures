import { requireFounder, forbiddenResponse } from "@/lib/auth-context";
import { verifyAuditChain } from "@/lib/audit";
import { db } from "@/lib/db";
import { errorResponse, noStore } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requireFounder();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") ?? 50)));
    const [logs, chain] = await Promise.all([
      db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: limit }),
      verifyAuditChain(5000),
    ]);
    return noStore({ chain, logs });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
