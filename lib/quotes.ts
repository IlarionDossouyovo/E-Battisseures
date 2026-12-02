import { db } from "./db";
import { computeTotals } from "./money";
import { resolveUnitPrice } from "./catalog";
import { randomToken } from "./crypto";

export type QuoteItemInput = { productId: string; quantity: number };

export type CreateQuoteInput = {
  items: QuoteItemInput[];
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  city?: string;
  notes?: string;
  userId?: string | null;
  organisationId?: string | null;
};

export class QuoteValidationError extends Error {
  readonly status = 400;
}

function quoteNumber(): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  return `DEV-${ym}-${randomToken(4).replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6)}`;
}

export async function createQuote(input: CreateQuoteInput) {
  if (!input.items?.length) throw new QuoteValidationError("Le devis doit contenir au moins une ligne.");
  if (input.items.length > 100) throw new QuoteValidationError("Trop de lignes (100 maximum).");
  if (!input.customerName?.trim()) throw new QuoteValidationError("Nom du client requis.");

  const ids = [...new Set(input.items.map((i) => i.productId))];
  const products = await db.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: { priceTiers: true },
  });
  if (products.length !== ids.length) throw new QuoteValidationError("Un produit demandé est introuvable ou inactif.");

  const lines = input.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const quantity = Math.floor(item.quantity);
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100_000) {
      throw new QuoteValidationError(`Quantité invalide pour ${product.name}.`);
    }
    const unitPriceXof = resolveUnitPrice(product, quantity);
    return {
      productId: product.id,
      description: product.name,
      unit: product.unit,
      quantity,
      unitPriceXof,
      taxRate: product.taxRate,
      totalXof: unitPriceXof * quantity,
    };
  });

  const totals = computeTotals(lines);
  return db.quote.create({
    data: {
      number: quoteNumber(),
      token: randomToken(18),
      userId: input.userId ?? null,
      organisationId: input.organisationId ?? null,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone?.trim() || null,
      customerEmail: input.customerEmail?.trim() || null,
      city: input.city?.trim() || null,
      notes: input.notes?.trim() || null,
      status: "SENT",
      ...totals,
      validUntil: new Date(Date.now() + 14 * 86_400_000),
      lines: { create: lines },
    },
    include: { lines: true },
  });
}

export async function getQuoteByToken(token: string) {
  const quote = await db.quote.findUnique({ where: { token }, include: { lines: true } });
  if (!quote) return null;
  if (quote.status === "SENT" && quote.validUntil.getTime() < Date.now()) {
    return { ...quote, status: "EXPIRED" as const };
  }
  return quote;
}
