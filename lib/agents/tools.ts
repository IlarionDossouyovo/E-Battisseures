import type { AgentAction, Prisma, RiskLevel } from "@prisma/client";
import { db } from "../db";
import { stockAlerts, searchProducts } from "../catalog";
import { searchMemory } from "../memory";
import { formatXof } from "../money";
import { randomToken } from "../crypto";

export type Source = { table: string; label: string; date?: string };

export type ToolOutcome = {
  summary: string;
  data: unknown;
  sources: Source[];
  proposal?: { amountXof: number; risk: RiskLevel; label: string };
};

export type ToolDefinition = {
  name: string;
  description: string;
  kind: "read" | "action";
  risk: RiskLevel;
  financial: boolean;
  argsSchema: Record<string, string>;
  prepare: (args: Record<string, unknown>, ctx: { principalId: string }) => Promise<ToolOutcome>;
};

const num = (v: unknown, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v.trim() : fallback);

async function salesSummary(args: Record<string, unknown>): Promise<ToolOutcome> {
  const days = Math.min(90, Math.max(1, num(args.days, 1)));
  const since = new Date(Date.now() - days * 86_400_000);
  const orders = await db.order.findMany({
    where: { createdAt: { gte: since }, status: { not: "CANCELLED" } },
    include: { warehouse: true },
  });
  const revenue = orders.reduce((s, o) => s + o.totalXof, 0);
  const byWarehouse = new Map<string, number>();
  for (const o of orders) {
    const key = o.warehouse?.name ?? "Non affecté";
    byWarehouse.set(key, (byWarehouse.get(key) ?? 0) + o.totalXof);
  }
  const detail = [...byWarehouse.entries()].map(([warehouse, total]) => `${warehouse} : ${formatXof(total)}`);
  return {
    summary: `Sur les ${days} dernier(s) jour(s) : ${orders.length} commande(s), ${formatXof(revenue)} de chiffre d'affaires.${
      detail.length ? ` Répartition — ${detail.join(" ; ")}.` : ""
    }`,
    data: { days, orders: orders.length, revenueXof: revenue, byWarehouse: Object.fromEntries(byWarehouse) },
    sources: [{ table: "Order", label: `${orders.length} commandes`, date: new Date().toISOString().slice(0, 10) }],
  };
}

async function stockAlertsTool(): Promise<ToolOutcome> {
  const alerts = await stockAlerts();
  const top = alerts.slice(0, 8);
  return {
    summary: alerts.length
      ? `${alerts.length} référence(s) sous le seuil. ${top
          .map((a) => `${a.product} (${a.warehouse}) : ${a.available} restant(s)`)
          .join(" ; ")}.`
      : "Aucune rupture imminente : tous les stocks sont au-dessus des seuils.",
    data: { count: alerts.length, alerts },
    sources: [{ table: "Stock", label: "Stock disponible par dépôt", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function unpaidInvoices(args: Record<string, unknown>): Promise<ToolOutcome> {
  const minDays = Math.max(0, num(args.minDays, 0));
  const cutoff = new Date(Date.now() - minDays * 86_400_000);
  const invoices = await db.invoice.findMany({
    where: { status: { in: ["ISSUED", "PARTIALLY_PAID"] }, dueDate: { lt: cutoff } },
    orderBy: { dueDate: "asc" },
    take: 50,
  });
  const total = invoices.reduce((s, i) => s + i.totalXof, 0);
  return {
    summary: invoices.length
      ? `${invoices.length} facture(s) impayée(s) de plus de ${minDays} jour(s), pour ${formatXof(total)}. Principales : ${invoices
          .slice(0, 5)
          .map((i) => `${i.number} (${formatXof(i.totalXof)})`)
          .join(", ")}.`
      : `Aucune facture impayée de plus de ${minDays} jour(s).`,
    data: { count: invoices.length, totalXof: total, invoices: invoices.map((i) => ({ number: i.number, totalXof: i.totalXof, dueDate: i.dueDate })) },
    sources: [{ table: "Invoice", label: "Factures émises non réglées", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function topProducts(args: Record<string, unknown>): Promise<ToolOutcome> {
  const days = Math.min(90, Math.max(1, num(args.days, 30)));
  const limit = Math.min(20, Math.max(1, num(args.limit, 5)));
  const since = new Date(Date.now() - days * 86_400_000);
  const lines = await db.orderLine.findMany({
    where: { order: { createdAt: { gte: since }, status: { not: "CANCELLED" } } },
    include: { product: true },
  });
  const map = new Map<string, { name: string; quantity: number; revenueXof: number }>();
  for (const line of lines) {
    const key = line.productId ?? line.description;
    const entry = map.get(key) ?? { name: line.product?.name ?? line.description, quantity: 0, revenueXof: 0 };
    entry.quantity += line.quantity;
    entry.revenueXof += line.totalXof;
    map.set(key, entry);
  }
  const top = [...map.values()].sort((a, b) => b.revenueXof - a.revenueXof).slice(0, limit);
  return {
    summary: top.length
      ? `Top ${top.length} sur ${days} jours : ${top.map((t) => `${t.name} (${t.quantity} u., ${formatXof(t.revenueXof)})`).join(" ; ")}.`
      : "Aucune vente enregistrée sur la période.",
    data: { days, top },
    sources: [{ table: "OrderLine", label: "Lignes de commande", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function cashPosition(): Promise<ToolOutcome> {
  const entries = await db.journalEntry.findMany();
  const accounts = new Map<string, { debit: number; credit: number }>();
  for (const e of entries) {
    const acc = accounts.get(e.account) ?? { debit: 0, credit: 0 };
    acc.debit += e.debitXof;
    acc.credit += e.creditXof;
    accounts.set(e.account, acc);
  }
  const cash = accounts.get("521") ?? { debit: 0, credit: 0 };
  const receivable = accounts.get("411") ?? { debit: 0, credit: 0 };
  const balance = cash.debit - cash.credit;
  return {
    summary: `Trésorerie encaissée : ${formatXof(balance)}. Créances clients : ${formatXof(
      receivable.debit - receivable.credit,
    )}. ${entries.length} écriture(s) au journal.`,
    data: { cashXof: balance, receivablesXof: receivable.debit - receivable.credit, accounts: Object.fromEntries(accounts) },
    sources: [{ table: "JournalEntry", label: "Journal comptable", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function lateDeliveries(): Promise<ToolOutcome> {
  const deliveries = await db.delivery.findMany({
    where: { status: { in: ["PLANNED", "LOADING", "IN_TRANSIT"] }, scheduledAt: { lt: new Date() } },
    include: { order: true },
    take: 20,
  });
  return {
    summary: deliveries.length
      ? `${deliveries.length} livraison(s) en retard. ${deliveries
          .slice(0, 5)
          .map((d) => `${d.order.number} → ${d.order.deliveryCity}`)
          .join(" ; ")}.`
      : "Aucune livraison en retard.",
    data: { count: deliveries.length, deliveries: deliveries.map((d) => ({ order: d.order.number, city: d.order.deliveryCity, status: d.status })) },
    sources: [{ table: "Delivery", label: "Livraisons planifiées", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function catalogSearch(args: Record<string, unknown>): Promise<ToolOutcome> {
  const q = str(args.query);
  const result = await searchProducts({ q, perPage: 8 });
  return {
    summary: result.items.length
      ? `${result.total} produit(s) pour « ${q} ». ${result.items
          .slice(0, 5)
          .map((p) => `${p.name} — ${formatXof(p.basePriceXof)}/${p.unit}`)
          .join(" ; ")}.`
      : `Aucun produit trouvé pour « ${q} ».`,
    data: { total: result.total, items: result.items.map((p) => ({ name: p.name, priceXof: p.basePriceXof, unit: p.unit, slug: p.slug })) },
    sources: [{ table: "Product", label: "Catalogue produits" }],
  };
}

async function supplierCompare(args: Record<string, unknown>): Promise<ToolOutcome> {
  const q = str(args.query);
  const result = await searchProducts({ q, perPage: 20 });
  const rows = result.items
    .map((p) => ({ product: p.name, supplier: p.supplier?.name ?? "—", priceXof: p.basePriceXof, leadTimeDays: p.supplier?.leadTimeDays ?? null, productId: p.id }))
    .sort((a, b) => a.priceXof - b.priceXof);
  return {
    summary: rows.length
      ? `Comparaison pour « ${q} » : ${rows
          .slice(0, 5)
          .map((r) => `${r.supplier} → ${formatXof(r.priceXof)}`)
          .join(" ; ")}.`
      : `Aucun fournisseur trouvé pour « ${q} ».`,
    data: { rows },
    sources: [{ table: "Product", label: "Prix fournisseurs" }],
  };
}

async function customerLookup(args: Record<string, unknown>): Promise<ToolOutcome> {
  const q = str(args.query);
  const users = await db.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
          ],
        }
      : {},
    include: { _count: { select: { orders: true } } },
    take: 10,
  });
  return {
    summary: users.length
      ? `${users.length} client(s) trouvé(s) : ${users.map((u) => `${u.name} (${u._count.orders} commande(s))`).join(" ; ")}.`
      : "Aucun client trouvé.",
    data: { users: users.map((u) => ({ name: u.name, email: u.email, orders: u._count.orders })) },
    sources: [{ table: "User", label: "Clients" }],
  };
}

async function priceWatch(): Promise<ToolOutcome> {
  const products = await db.product.findMany({ where: { isActive: true }, include: { priceTiers: true, category: true } });
  const rows = products
    .map((p) => {
      const lowest = p.priceTiers.reduce((min, t) => Math.min(min, t.unitPriceXof), p.basePriceXof);
      const discount = p.basePriceXof ? 1 - lowest / p.basePriceXof : 0;
      return { name: p.name, category: p.category.name, basePriceXof: p.basePriceXof, lowestTierXof: lowest, discountPct: Math.round(discount * 100) };
    })
    .sort((a, b) => b.discountPct - a.discountPct)
    .slice(0, 8);
  return {
    summary: `Paliers dégressifs les plus profonds : ${rows.map((r) => `${r.name} (-${r.discountPct}%)`).join(" ; ")}.`,
    data: { rows },
    sources: [{ table: "PriceTier", label: "Paliers de prix" }],
  };
}

async function staffingOverview(): Promise<ToolOutcome> {
  const counts = await db.user.groupBy({ by: ["role"], _count: { _all: true } });
  return {
    summary: `Effectif : ${counts.map((c) => `${c.role} ${c._count._all}`).join(", ")}.`,
    data: { counts: counts.map((c) => ({ role: c.role, count: c._count._all })) },
    sources: [{ table: "User", label: "Utilisateurs par rôle" }],
  };
}

async function securityOverview(): Promise<ToolOutcome> {
  const since = new Date(Date.now() - 7 * 86_400_000);
  const [denied, failed, critical] = await Promise.all([
    db.auditLog.count({ where: { action: "AGENT_ACCESS_DENIED", createdAt: { gte: since } } }),
    db.auditLog.count({ where: { action: "LOGIN_FAILED", createdAt: { gte: since } } }),
    db.auditLog.count({ where: { severity: "CRITICAL", createdAt: { gte: since } } }),
  ]);
  return {
    summary: `7 derniers jours : ${denied} refus d'accès agents, ${failed} échec(s) de connexion, ${critical} événement(s) critique(s).`,
    data: { deniedAgentAccess: denied, failedLogins: failed, criticalEvents: critical },
    sources: [{ table: "AuditLog", label: "Journal d'audit", date: new Date().toISOString().slice(0, 10) }],
  };
}

async function documentAnalysisSummary(): Promise<ToolOutcome> {
  const docs = await db.document.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
  const pending = docs.filter((d) => (d.confidence ?? 1) < 0.75).length;
  return {
    summary: `${docs.length} document(s) récent(s), dont ${pending} à valider manuellement (confiance < 75 %).`,
    data: { documents: docs.map((d) => ({ filename: d.filename, status: d.status, confidence: d.confidence })) },
    sources: [{ table: "Document", label: "Documents analysés" }],
  };
}

async function memorySearchTool(args: Record<string, unknown>): Promise<ToolOutcome> {
  const q = str(args.query);
  const hits = await searchMemory(q, 5);
  return {
    summary: hits.length
      ? `Mémoire entreprise : ${hits.map((h) => `${h.title} (pertinence ${(h.similarity * 100).toFixed(0)} %)`).join(" ; ")}.`
      : "Aucun élément de mémoire ne correspond.",
    data: { hits },
    sources: hits.map((h) => ({ table: "Memory", label: h.title, date: h.source ?? undefined })),
  };
}

async function legalDraft(args: Record<string, unknown>): Promise<ToolOutcome> {
  const subject = str(args.subject, "conditions générales de vente");
  const draft = `BROUILLON — ${subject.toUpperCase()}\n\n1. Objet\nLes présentes conditions encadrent la vente de matériaux de construction par E-Bâtisseurs by ELECTRON.\n\n2. Prix et paiement\nLes prix sont exprimés en francs CFA, TVA en vigueur incluse. Le paiement peut être effectué par Mobile Money, carte, virement ou à la livraison.\n\n3. Livraison\nLes délais sont indicatifs et confirmés à la commande. La réception vaut acceptation des quantités livrées.\n\n4. Garanties et réclamations\nToute réclamation doit être formulée dans les 48 heures suivant la livraison, photos à l'appui.\n\n5. Données personnelles\nLes données sont traitées conformément au Code du numérique du Bénin et au RGPD pour les clients européens.\n\nDocument indicatif à faire valider par un juriste local.`;
  return {
    summary: "Brouillon de document juridique généré. Information uniquement, ne constitue pas un conseil juridique ; validation par un juriste requise.",
    data: { draft, subject },
    sources: [{ table: "Memory", label: "Modèles juridiques internes" }],
  };
}

async function createPurchaseOrder(args: Record<string, unknown>): Promise<ToolOutcome> {
  const query = str(args.query);
  const quantity = Math.max(1, Math.floor(num(args.quantity, 1)));
  if (quantity > 100_000) throw new Error("Quantité hors plafond (100 000 maximum).");
  const result = await searchProducts({ q: query, perPage: 20 });
  if (!result.items.length) throw new Error(`Aucun produit pour « ${query} »`);
  const cheapest = [...result.items].sort((a, b) => a.basePriceXof - b.basePriceXof)[0];
  if (!cheapest.supplierId) throw new Error(`Aucun fournisseur rattaché à ${cheapest.name}`);
  const amountXof = cheapest.basePriceXof * quantity;
  return {
    summary: `Commande préparée : ${quantity} × ${cheapest.name} chez ${cheapest.supplier?.name ?? "fournisseur"} pour ${formatXof(
      amountXof,
    )}. Elle reste en attente de votre approbation explicite.`,
    data: {
      productId: cheapest.id,
      productName: cheapest.name,
      supplierId: cheapest.supplierId,
      supplierName: cheapest.supplier?.name ?? null,
      quantity,
      unitPriceXof: cheapest.basePriceXof,
      amountXof,
    },
    sources: [{ table: "Product", label: `${cheapest.name} — ${cheapest.supplier?.name ?? "fournisseur"}` }],
    proposal: { amountXof, risk: "HIGH", label: `Bon de commande ${quantity} × ${cheapest.name}` },
  };
}

async function sendQuoteFollowup(args: Record<string, unknown>): Promise<ToolOutcome> {
  const quoteNumber = str(args.quoteNumber);
  const quote = await db.quote.findFirst({ where: { number: quoteNumber }, include: { lines: true } });
  if (!quote) throw new Error("Devis introuvable");
  return {
    summary: `Relance préparée pour le devis ${quote.number} (${formatXof(quote.totalXof)}, ${quote.customerName}). En attente de validation.`,
    data: { quoteId: quote.id, number: quote.number, customerName: quote.customerName, totalXof: quote.totalXof },
    sources: [{ table: "Quote", label: quote.number }],
    proposal: { amountXof: 0, risk: "MEDIUM", label: `Relance devis ${quote.number}` },
  };
}

async function scheduleDeliveryRoute(args: Record<string, unknown>): Promise<ToolOutcome> {
  const orderNumbers = Array.isArray(args.orderNumbers) ? args.orderNumbers.map((o) => String(o)) : [];
  const date = str(args.date, new Date().toISOString().slice(0, 10));
  const orders = await db.order.findMany({ where: { number: { in: orderNumbers } }, include: { delivery: true } });
  if (!orders.length) throw new Error("Aucune commande valide pour la tournée");
  return {
    summary: `Tournée préparée le ${date} pour ${orders.length} commande(s) : ${orders.map((o) => o.number).join(", ")}. En attente de validation.`,
    data: { orderIds: orders.map((o) => o.id), orderNumbers: orders.map((o) => o.number), date },
    sources: [{ table: "Order", label: "Commandes à livrer" }],
    proposal: { amountXof: 0, risk: "MEDIUM", label: `Tournée du ${date}` },
  };
}

async function publishMarketingPost(args: Record<string, unknown>): Promise<ToolOutcome> {
  const channel = str(args.channel, "WhatsApp");
  const content = str(args.content);
  if (!content) throw new Error("Contenu du post requis");
  return {
    summary: `Publication ${channel} préparée (${content.slice(0, 80)}${content.length > 80 ? "…" : ""}). En attente de validation du fondateur.`,
    data: { channel, content },
    sources: [{ table: "Product", label: "Contenu marketing" }],
    proposal: { amountXof: 0, risk: "MEDIUM", label: `Publication ${channel}` },
  };
}

export const TOOLS: Record<string, ToolDefinition> = {
  sales_summary: {
    name: "sales_summary",
    description: "Chiffre d'affaires et nombre de commandes sur N jours, par dépôt",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { days: "number" },
    prepare: async (args) => salesSummary(args),
  },
  stock_alerts: {
    name: "stock_alerts",
    description: "Références sous le seuil de réapprovisionnement",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => stockAlertsTool(),
  },
  unpaid_invoices: {
    name: "unpaid_invoices",
    description: "Factures impayées de plus de N jours",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { minDays: "number" },
    prepare: async (args) => unpaidInvoices(args),
  },
  top_products: {
    name: "top_products",
    description: "Meilleures ventes par chiffre d'affaires",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { days: "number", limit: "number" },
    prepare: async (args) => topProducts(args),
  },
  cash_position: {
    name: "cash_position",
    description: "Trésorerie et créances depuis le journal comptable",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => cashPosition(),
  },
  late_deliveries: {
    name: "late_deliveries",
    description: "Livraisons en retard",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => lateDeliveries(),
  },
  catalog_search: {
    name: "catalog_search",
    description: "Recherche dans le catalogue produits",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { query: "string" },
    prepare: async (args) => catalogSearch(args),
  },
  supplier_compare: {
    name: "supplier_compare",
    description: "Compare les prix fournisseurs pour un produit",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { query: "string" },
    prepare: async (args) => supplierCompare(args),
  },
  customer_lookup: {
    name: "customer_lookup",
    description: "Recherche un client par nom, e-mail ou téléphone",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { query: "string" },
    prepare: async (args) => customerLookup(args),
  },
  price_watch: {
    name: "price_watch",
    description: "Analyse des paliers de prix et des marges",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => priceWatch(),
  },
  staffing_overview: {
    name: "staffing_overview",
    description: "Effectif par rôle",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => staffingOverview(),
  },
  security_overview: {
    name: "security_overview",
    description: "Anomalies de sécurité des 7 derniers jours",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => securityOverview(),
  },
  document_analysis_summary: {
    name: "document_analysis_summary",
    description: "Documents analysés et confiance d'extraction",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: {},
    prepare: async () => documentAnalysisSummary(),
  },
  memory_search: {
    name: "memory_search",
    description: "Recherche sémantique dans la mémoire entreprise (pgvector)",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { query: "string" },
    prepare: async (args) => memorySearchTool(args),
  },
  legal_draft: {
    name: "legal_draft",
    description: "Brouillon de document juridique (information uniquement)",
    kind: "read",
    risk: "LOW",
    financial: false,
    argsSchema: { subject: "string" },
    prepare: async (args) => legalDraft(args),
  },
  create_purchase_order: {
    name: "create_purchase_order",
    description: "Prépare un bon de commande fournisseur (action financière, approbation obligatoire)",
    kind: "action",
    risk: "HIGH",
    financial: true,
    argsSchema: { query: "string", quantity: "number" },
    prepare: async (args) => createPurchaseOrder(args),
  },
  send_quote_followup: {
    name: "send_quote_followup",
    description: "Prépare une relance de devis client",
    kind: "action",
    risk: "MEDIUM",
    financial: false,
    argsSchema: { quoteNumber: "string" },
    prepare: async (args) => sendQuoteFollowup(args),
  },
  schedule_delivery_route: {
    name: "schedule_delivery_route",
    description: "Prépare une tournée de livraison",
    kind: "action",
    risk: "MEDIUM",
    financial: false,
    argsSchema: { orderNumbers: "array", date: "string" },
    prepare: async (args) => scheduleDeliveryRoute(args),
  },
  publish_marketing_post: {
    name: "publish_marketing_post",
    description: "Prépare une publication marketing (validation du fondateur requise)",
    kind: "action",
    risk: "MEDIUM",
    financial: false,
    argsSchema: { channel: "string", content: "string" },
    prepare: async (args) => publishMarketingPost(args),
  },
  block_ip: {
    name: "block_ip",
    description: "Blocage défensif temporaire d'une adresse IP (60 minutes maximum)",
    kind: "action",
    risk: "MEDIUM",
    financial: false,
    argsSchema: { ip: "string", minutes: "number" },
    prepare: async (args) => ({
      summary: `Blocage défensif de ${str(args.ip)} pendant ${Math.min(60, Math.max(1, num(args.minutes, 15)))} minutes.`,
      data: { ip: str(args.ip), minutes: Math.min(60, Math.max(1, num(args.minutes, 15))) },
      sources: [{ table: "AuditLog", label: "Tentatives d'accès" }],
      proposal: { amountXof: 0, risk: "MEDIUM", label: "Blocage IP défensif" },
    }),
  },
};

/** Exécution d'une action approuvée. Aucun décaissement, aucune suppression irréversible. */
export async function executeApprovedAction(action: AgentAction): Promise<Record<string, unknown>> {
  const args = (action.args ?? {}) as Record<string, unknown>;
  switch (action.tool) {
    case "create_purchase_order": {
      const data = action.result as Record<string, unknown>;
      const supplierId = String(data.supplierId ?? args.supplierId ?? "");
      const productId = String(data.productId ?? args.productId ?? "");
      const quantity = Number(data.quantity ?? args.quantity ?? 0);
      const unitPriceXof = Number(data.unitPriceXof ?? args.unitPriceXof ?? 0);
      if (!supplierId || !productId || quantity < 1) throw new Error("Paramètres de commande incomplets");
      const number = `BC-${new Date().getFullYear()}-${randomToken(3).replace(/[^A-Z0-9]/gi, "").toUpperCase()}`;
      const po = await db.purchaseOrder.create({
        data: {
          number,
          supplierId,
          status: "APPROVED",
          totalXof: quantity * unitPriceXof,
          expectedAt: new Date(Date.now() + 7 * 86_400_000),
          lines: {
            create: {
              productId,
              description: String(data.productName ?? "Réapprovisionnement"),
              quantity,
              unitPriceXof,
              totalXof: quantity * unitPriceXof,
            },
          },
        },
      });
      return { purchaseOrderId: po.id, number: po.number, totalXof: po.totalXof, status: po.status };
    }
    case "send_quote_followup": {
      const quoteId = String((action.result as Record<string, unknown>).quoteId ?? args.quoteId ?? "");
      const quote = await db.quote.findUnique({ where: { id: quoteId } });
      if (!quote) throw new Error("Devis introuvable");
      await db.notification.create({
        data: {
          channel: "WHATSAPP",
          title: `Relance devis ${quote.number}`,
          body: `Bonjour ${quote.customerName}, votre devis ${quote.number} est toujours valable.`,
        },
      });
      return { quoteId, notification: "QUEUED" };
    }
    case "schedule_delivery_route": {
      const data = action.result as { orderIds?: string[]; date?: string };
      const orderIds = data.orderIds ?? [];
      const route = await db.route.create({
        data: {
          code: `TRN-${randomToken(4).replace(/[^A-Z0-9]/gi, "").toUpperCase()}`,
          date: new Date(data.date ?? Date.now()),
          status: "PLANNED",
        },
      });
      for (const orderId of orderIds) {
        await db.delivery.updateMany({ where: { orderId }, data: { routeId: route.id } });
      }
      return { routeId: route.id, code: route.code, deliveries: orderIds.length };
    }
    case "publish_marketing_post": {
      const data = action.result as { channel?: string; content?: string };
      await db.notification.create({
        data: {
          channel: "PUSH",
          title: `Publication ${data.channel ?? "marketing"} validée`,
          body: data.content ?? "",
          status: "SENT",
          sentAt: new Date(),
        },
      });
      return { published: true, channel: data.channel ?? null };
    }
    case "block_ip": {
      const data = action.result as { ip?: string; minutes?: number };
      await db.alert.create({
        data: {
          type: "BLOCAGE_IP",
          severity: "WARNING",
          title: `IP bloquée : ${data.ip ?? "inconnue"}`,
          message: `Blocage défensif de ${data.minutes ?? 15} minutes appliqué par la Sentinelle.`,
        },
      });
      return { blocked: true, ip: data.ip ?? null, minutes: data.minutes ?? 15 };
    }
    default:
      throw new Error(`Aucun exécuteur pour l'outil ${action.tool}`);
  }
}
