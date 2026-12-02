import type { Prisma, Product } from "@prisma/client";
import { db } from "./db";

export type ProductWithStock = Prisma.ProductGetPayload<{
  include: { category: true; priceTiers: true; stocks: { include: { warehouse: true } }; reviews: true };
}>;

export async function listCategories() {
  return db.category.findMany({
    where: { parentId: null },
    orderBy: { position: "asc" },
    include: {
      children: {
        orderBy: { position: "asc" },
        include: { _count: { select: { subcategoryProducts: true } } },
      },
      _count: { select: { products: true } },
    },
  });
}

export type SearchParams = {
  q?: string;
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "pertinence" | "prix_asc" | "prix_desc" | "nouveau";
  page?: number;
  perPage?: number;
};

export async function searchProducts(params: SearchParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 12));
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (params.category) where.category = { slug: params.category };
  if (params.subcategory) where.subcategory = { slug: params.subcategory };
  if (params.q?.trim()) {
    const q = params.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { brand: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
    ];
  }
  if (params.minPrice || params.maxPrice) {
    where.basePriceXof = {
      ...(params.minPrice ? { gte: params.minPrice } : {}),
      ...(params.maxPrice ? { lte: params.maxPrice } : {}),
    };
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    params.sort === "prix_asc"
      ? { basePriceXof: "asc" }
      : params.sort === "prix_desc"
        ? { basePriceXof: "desc" }
        : params.sort === "nouveau"
          ? { createdAt: "desc" }
          : { isFeatured: "desc" };

  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [orderBy, { name: "asc" }],
      skip: (page - 1) * perPage,
      take: perPage,
      include: { category: true, subcategory: true, supplier: true, stocks: true, priceTiers: { orderBy: { minQty: "asc" } } },
    }),
    db.product.count({ where }),
  ]);
  return { items, total, page, perPage, pages: Math.ceil(total / perPage) };
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      category: true,
      subcategory: true,
      supplier: true,
      priceTiers: { orderBy: { minQty: "asc" } },
      stocks: { include: { warehouse: true } },
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 8 },
      variants: { where: { isActive: true } },
    },
  });
}

export async function featuredProducts(limit = 8) {
  return db.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: { category: true, stocks: true },
    take: limit,
    orderBy: { name: "asc" },
  });
}

/** Prix dégressif : le palier le plus élevé atteint par la quantité s'applique. */
export function resolveUnitPrice(
  product: Pick<Product, "basePriceXof"> & { priceTiers?: Array<{ minQty: number; unitPriceXof: number }> },
  quantity: number,
): number {
  const tiers = [...(product.priceTiers ?? [])].sort((a, b) => a.minQty - b.minQty);
  let price = product.basePriceXof;
  for (const tier of tiers) if (quantity >= tier.minQty) price = tier.unitPriceXof;
  return price;
}

export function availableStock(stocks: Array<{ quantity: number; reserved: number }>): number {
  return stocks.reduce((sum, s) => sum + Math.max(0, s.quantity - s.reserved), 0);
}

export async function stockAlerts() {
  const rows = await db.stock.findMany({
    include: { product: true, warehouse: true },
    where: { product: { isActive: true } },
  });
  return rows
    .filter((s) => s.quantity - s.reserved <= s.minLevel)
    .map((s) => ({
      product: s.product.name,
      sku: s.product.sku,
      warehouse: s.warehouse.name,
      available: s.quantity - s.reserved,
      minLevel: s.minLevel,
    }))
    .sort((a, b) => a.available - b.available);
}
