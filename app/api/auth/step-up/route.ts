import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { decryptSecret } from "@/lib/crypto";
import { verifyTotp } from "@/lib/totp";
import { appendAudit } from "@/lib/audit";
import { requirePrincipal, requestMeta } from "@/lib/auth-context";
import { markStepUp } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ code: z.string().regex(/^\d{6}$/) });

export async function POST(request: Request) {
  const principal = await requirePrincipal();
  const limit = rateLimit(`stepup:${principal.id}`, 6, 5 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Trop de tentatives" }, { status: 429 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Code invalide" }, { status: 400 });

  const user = await db.user.findUnique({ where: { id: principal.id } });
  if (!user?.totpSecret || !verifyTotp(decryptSecret(user.totpSecret), parsed.data.code)) {
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "STEP_UP_FAILED",
      ip: meta.ip,
      userAgent: meta.userAgent,
      severity: "WARNING",
    });
    return NextResponse.json({ error: "Code invalide" }, { status: 401 });
  }

  await markStepUp(principal.sessionId);
  const meta = await requestMeta();
  await appendAudit({
    actorId: principal.id,
    actorRole: principal.role,
    action: "STEP_UP_SUCCESS",
    ip: meta.ip,
    userAgent: meta.userAgent,
  });
  return NextResponse.json({ ok: true });
}
