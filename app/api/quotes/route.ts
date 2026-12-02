import { z } from "zod";
import { createQuote } from "@/lib/quotes";
import { getPrincipal, requestMeta } from "@/lib/auth-context";
import { appendAudit } from "@/lib/audit";
import { errorResponse, noStore } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(100_000) })).min(1).max(100),
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().max(30).optional(),
  customerEmail: z.string().email().optional(),
  city: z.string().max(80).optional(),
  notes: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
    if (!rateLimit(`quote:${ip}`, 20, 10 * 60_000).ok) {
      return noStore({ error: "Trop de demandes de devis" }, 429);
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "Données du devis invalides", details: parsed.error.flatten() }, 400);

    const principal = await getPrincipal();
    const quote = await createQuote({
      ...parsed.data,
      userId: principal?.id ?? null,
    });
    const meta = await requestMeta();
    await appendAudit({
      actorId: principal?.id ?? null,
      actorRole: principal?.role ?? "ANONYME",
      action: "QUOTE_CREATED",
      entity: "Quote",
      entityId: quote.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
      metadata: { totalXof: quote.totalXof, lines: quote.lines.length },
    });
    return noStore({ token: quote.token, number: quote.number, totalXof: quote.totalXof, url: `/devis/${quote.token}` }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
