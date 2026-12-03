import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { TRADES } from "@/lib/trades";
import { BLOG_POSTS } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.appUrl.replace(/\/$/, "");
  const [products, categories] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ select: { slug: true } }),
  ]);

  const staticRoutes = [
    "",
    "/couverture",
    "/catalogue",
    "/metiers",
    "/blog",
    "/installer",
    "/estimation",
    "/chantiers",
    "/inscription",
    "/parrainage",
    "/contact",
    "/paiement/simulateur",
    "/legal/cgv",
    "/legal/confidentialite",
    "/legal/mentions",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: `${base}/categorie/${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: `${base}/produit/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...TRADES.map((trade) => ({
      url: `${base}/metiers/${trade.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...BLOG_POSTS.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...["cotonou", "abomey-calavi", "porto-novo", "seme-podji", "ouidah", "bohicon", "abomey", "parakou", "natitingou", "djougou", "kandi", "lokossa", "save", "banikoara"].map((city) => ({
      url: `${base}/ville/${city}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
