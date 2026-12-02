import { requireFounder, forbiddenResponse } from "@/lib/auth-context";
import { agentDashboard } from "@/lib/agents/runtime";
import { errorResponse, noStore } from "@/lib/http";

export async function GET() {
  try {
    await requireFounder();
    const dashboard = await agentDashboard();
    return noStore({
      runs: dashboard.runs.map((r) => ({
        id: r.id,
        agent: r.agent.name,
        status: r.status,
        input: r.input,
        output: r.output,
        sources: r.sources,
        costXof: r.costXof,
        durationMs: r.durationMs,
        blockedReason: r.blockedReason,
        createdAt: r.createdAt,
      })),
      approvals: dashboard.approvals.map((a) => ({
        id: a.id,
        tool: a.action.tool,
        agent: a.action.agent.name,
        amountXof: a.action.amountXof,
        riskLevel: a.action.riskLevel,
        summary: (a.action.result as { summary?: string })?.summary ?? null,
        createdAt: a.createdAt,
      })),
      monthSpendXof: dashboard.monthSpendXof,
      alerts: dashboard.alerts,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AccessDeniedError") return forbiddenResponse(error);
    return errorResponse(error);
  }
}
