import { db } from "@/lib/db";
import { agentsEnabled } from "@/lib/settings";
import { env } from "@/lib/env";

export async function GET() {
  const started = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({
      status: "ok",
      database: "ok",
      agentsEnabled: await agentsEnabled(),
      aiProvider: env.aiProvider,
      paymentProvider: env.paymentProvider,
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return Response.json({ status: "degraded", database: "unreachable" }, { status: 503 });
  }
}
