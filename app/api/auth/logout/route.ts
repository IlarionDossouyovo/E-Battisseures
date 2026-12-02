import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { appendAudit } from "@/lib/audit";
import { requestMeta, getPrincipal } from "@/lib/auth-context";
import { revokeSession, SESSION_COOKIE } from "@/lib/session";

export async function POST() {
  const store = await cookies();
  const principal = await getPrincipal();
  if (principal) {
    await revokeSession(principal.sessionId);
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal.id,
      actorRole: principal.role,
      action: "LOGOUT",
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
