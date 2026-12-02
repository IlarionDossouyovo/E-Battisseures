import { searchProducts } from "@/lib/catalog";
import { noStore } from "@/lib/http";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await searchProducts({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("categorie") ?? undefined,
    sort: (searchParams.get("tri") as "pertinence" | "prix_asc" | "prix_desc" | "nouveau" | null) ?? undefined,
    page: Number(searchParams.get("page") ?? 1),
    perPage: Number(searchParams.get("parPage") ?? 12),
  });
  return noStore({
    total: result.total,
    page: result.page,
    pages: result.pages,
    items: result.items.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      unit: p.unit,
      priceXof: p.basePriceXof,
      category: p.category.name,
      available: p.stocks.reduce((s, st) => s + Math.max(0, st.quantity - st.reserved), 0),
    })),
  });
}
