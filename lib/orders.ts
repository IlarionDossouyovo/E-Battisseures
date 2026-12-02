import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "./db";
import { sendNotification } from "./notifications";
import { computeTotals, deliveryFeeXof } from "./money";
import { resolveUnitPrice } from "./catalog";
import { randomToken } from "./crypto";

export type OrderItemInput = { productId: string; quantity: number };

export type CreateOrderInput = {
  items: OrderItemInput[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  deliveryCity: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  quoteToken?: string;
  userId?: string | null;
  organisationId?: string | null;
  projectId?: string | null;
  referralCode?: string | null;
};

export class OrderValidationError extends Error {
  readonly status = 400;
}

function orderNumber(): string {
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  return `CMD-${ym}-${randomToken(4).replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6)}`;
}

function invoiceNumber(): string {
  const now = new Date();
  return `FAC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}-${randomToken(4)
    .replace(/[^A-Z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 6)}`;
}

/** Le prix est toujours recalculé côté serveur : aucun prix client n'est accepté. */
export async function priceOrderItems(items: OrderItemInput[]) {
  if (!items?.length) throw new OrderValidationError("Panier vide.");
  if (items.length > 100) throw new OrderValidationError("Trop de lignes (100 maximum).");
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await db.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: { priceTiers: true, stocks: true },
  });
  if (products.length !== ids.length) throw new OrderValidationError("Un produit du panier est indisponible.");

  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const quantity = Math.floor(item.quantity);
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100_000) {
      throw new OrderValidationError(`Quantité invalide pour ${product.name}.`);
    }
    const available = product.stocks.reduce((s, st) => s + Math.max(0, st.quantity - st.reserved), 0);
    if (available < quantity) {
      throw new OrderValidationError(`Stock insuffisant pour ${product.name} (disponible : ${available}).`);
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
      stocks: product.stocks,
    };
  });
}

export async function createOrder(input: CreateOrderInput) {
  if (!input.customerName?.trim()) throw new OrderValidationError("Nom du client requis.");
  if (!input.customerPhone?.trim()) throw new OrderValidationError("Téléphone requis.");
  if (!input.deliveryAddress?.trim()) throw new OrderValidationError("Adresse de livraison requise.");

  const priced = await priceOrderItems(input.items);
  const totals = computeTotals(priced);
  const deliveryXof = deliveryFeeXof(input.deliveryCity, totals.subtotalXof);
  const warehouse = await db.warehouse.findFirst({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  if (!warehouse) throw new OrderValidationError("Aucun dépôt actif configuré.");

  const quote = input.quoteToken ? await db.quote.findUnique({ where: { token: input.quoteToken } }) : null;

  return db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        number: orderNumber(),
        userId: input.userId ?? null,
        organisationId: input.organisationId ?? null,
        quoteId: quote?.id ?? null,
        projectId: input.projectId ?? null,
        warehouseId: warehouse.id,
        status: "PENDING",
        subtotalXof: totals.subtotalXof,
        taxXof: totals.taxXof,
        deliveryXof,
        totalXof: totals.totalXof + deliveryXof,
        paymentMethod: input.paymentMethod,
        deliveryAddress: input.deliveryAddress.trim(),
        deliveryCity: input.deliveryCity.trim(),
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail?.trim() || null,
        referralCode: input.referralCode?.trim() || null,
        notes: input.notes?.trim() || null,
        lines: {
          create: priced.map(({ stocks: _stocks, ...line }) => line),
        },
        delivery: { create: { status: "PLANNED" } },
      },
      include: { lines: true, delivery: true },
    });

    for (const line of priced) {
      const stock = line.stocks.find((s) => s.warehouseId === warehouse.id) ?? line.stocks[0];
      if (!stock) continue;
      await tx.stock.update({
        where: { id: stock.id },
        data: { reserved: { increment: line.quantity } },
      });
      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          warehouseId: stock.warehouseId,
          type: "RESERVE",
          quantity: line.quantity,
          reference: order.number,
          note: "Réservation à la commande",
          userId: input.userId ?? null,
        },
      });
    }

    return order;
  });
}

/**
 * Confirmation après paiement encaissé : sortie de stock, facture, écritures comptables.
 * Idempotent : une commande déjà confirmée n'est pas retraitée.
 */
export async function confirmOrderPaid(orderId: string, paymentId: string) {
  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { lines: true } });
    if (!order) throw new OrderValidationError("Commande introuvable.");
    if (order.status !== "PENDING") {
      return { alreadyConfirmed: true as const, order };
    }

    const payment = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!payment || payment.orderId !== orderId) throw new OrderValidationError("Paiement incohérent.");

    await tx.payment.update({
      where: { id: paymentId },
      data: { status: "PAID", confirmedAt: new Date() },
    });
    const confirmed = await tx.order.update({
      where: { id: orderId },
      data: { status: "CONFIRMED", confirmedAt: new Date() },
      include: { lines: true },
    });

    for (const line of confirmed.lines) {
      if (!line.productId) continue;
      const stock = await tx.stock.findFirst({
        where: { productId: line.productId, warehouseId: order.warehouseId ?? undefined },
      });
      if (!stock) continue;
      await tx.stock.update({
        where: { id: stock.id },
        data: {
          quantity: { decrement: line.quantity },
          reserved: { decrement: line.quantity },
        },
      });
      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          warehouseId: stock.warehouseId,
          type: "OUT",
          quantity: line.quantity,
          reference: confirmed.number,
          note: "Sortie après paiement confirmé",
        },
      });
    }

    const invoice = await tx.invoice.create({
      data: {
        number: invoiceNumber(),
        orderId: confirmed.id,
        organisationId: confirmed.organisationId,
        status: "PAID",
        subtotalXof: confirmed.subtotalXof,
        taxXof: confirmed.taxXof,
        totalXof: confirmed.totalXof,
        dueDate: new Date(),
        issuedAt: new Date(),
        paidAt: new Date(),
      },
    });

    await tx.journalEntry.createMany({
      data: [
        { account: "411", label: `Client ${confirmed.customerName}`, debitXof: confirmed.totalXof, creditXof: 0, reference: invoice.number, source: "SALE" },
        { account: "701", label: "Ventes de marchandises", debitXof: 0, creditXof: confirmed.subtotalXof, reference: invoice.number, source: "SALE" },
        { account: "443", label: "TVA collectée", debitXof: 0, creditXof: confirmed.taxXof, reference: invoice.number, source: "SALE" },
        { account: "707", label: "Frais de livraison", debitXof: 0, creditXof: confirmed.deliveryXof, reference: invoice.number, source: "SALE" },
        { account: "521", label: `Encaissement ${payment.provider}`, debitXof: confirmed.totalXof, creditXof: 0, reference: payment.idempotencyKey, source: "PAYMENT" },
        { account: "411", label: "Règlement client", debitXof: 0, creditXof: confirmed.totalXof, reference: payment.idempotencyKey, source: "PAYMENT" },
      ],
    });

    let referrerId: string | null = null;
    if (confirmed.referralCode) {
      const referrer = await tx.user.findUnique({ where: { referralCode: confirmed.referralCode } });
      if (referrer && referrer.id !== confirmed.userId) {
        const existing = await tx.referral.findFirst({ where: { referrerId: referrer.id, refereeId: confirmed.userId } });
        if (!existing) {
          await tx.referral.create({
            data: {
              referrerId: referrer.id,
              refereeId: confirmed.userId,
              code: confirmed.referralCode,
              status: "REWARDED",
              convertedAt: new Date(),
            },
          });
          referrerId = referrer.id;
        }
      }
    }

    return { alreadyConfirmed: false as const, order: confirmed, invoice, referrerId };
  });

  if (!result.alreadyConfirmed) {
    await sendNotification({
      userId: result.order.userId,
      email: result.order.customerEmail,
      channel: "EMAIL",
      title: `Commande ${result.order.number} confirmée`,
      body: `Votre paiement de ${result.order.totalXof} FCFA a été confirmé.`,
    });
    if (result.referrerId) {
      await sendNotification({
        userId: result.referrerId,
        channel: "EMAIL",
        title: "Parrainage converti",
        body: `Votre code ${result.order.referralCode} a généré une commande. Récompense : 5 000 FCFA.`,
      });
    }
  }

  return result;
}

export async function orderStats() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [orders, paid, pending] = await Promise.all([
    db.order.findMany({ where: { createdAt: { gte: since } }, select: { totalXof: true, status: true, createdAt: true } }),
    db.payment.aggregate({ where: { status: "PAID" }, _sum: { amountXof: true } }),
    db.order.count({ where: { status: "PENDING" } }),
  ]);
  const revenue30 = orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.totalXof, 0);
  return {
    orders30: orders.length,
    revenue30Xof: revenue30,
    paidTotalXof: paid._sum.amountXof ?? 0,
    pendingOrders: pending,
    averageBasketXof: orders.length ? Math.round(revenue30 / orders.length) : 0,
  };
}

export type OrderWithRelations = Prisma.OrderGetPayload<{ include: { lines: true; payments: true; invoices: true } }>;
