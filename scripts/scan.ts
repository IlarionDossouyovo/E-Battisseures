import "dotenv/config";
import { db } from "../lib/db";

const BASE = (process.env.SCAN_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const ERROR_MARKERS = ["Application error", "Internal Server Error", "__next_error__", "<title>404"];

type Check = { path: string; status: number; ok: boolean; detail?: string };
const checks: Check[] = [];

async function get(path: string) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual", headers: { "User-Agent": "E-Batisseurs-Scanner/1.0" } });
  const text = res.status === 200 ? await res.text() : "";
  return { res, text };
}

async function checkPage(path: string) {
  const { res, text } = await get(path);
  const expected = [200, 307, 308];
  const marker = ERROR_MARKERS.find((m) => text.includes(m));
  const ok = expected.includes(res.status) && !marker;
  checks.push({ path, status: res.status, ok, detail: marker ?? (res.status === 200 ? `${text.length} o` : undefined) });
  return { res, text, ok };
}

async function main() {
  const [products, categories, order, quote] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true }, take: 3, orderBy: { createdAt: "asc" } }),
    db.category.findMany({ select: { slug: true } }),
    db.order.findFirst({ orderBy: { createdAt: "desc" }, select: { id: true } }),
    db.quote.findFirst({ orderBy: { createdAt: "desc" }, select: { token: true } }),
  ]);

  const staticRoutes = [
    "/", "/couverture", "/catalogue", "/catalogue?tri=prix_asc", "/estimation", "/chantiers",
    "/panier", "/connexion", "/inscription", "/parrainage",
    "/legal/cgv", "/legal/confidentialite", "/legal/mentions",
    "/sitemap.xml", "/robots.txt", "/api/health",
  ];
  const dynamicRoutes = [
    ...products.map((p) => `/produit/${p.slug}`),
    ...categories.map((c) => `/categorie/${c.slug}`),
    ...["cotonou", "abomey-calavi", "porto-novo", "seme-podji"].map((city) => `/ville/${city}`),
    ...(order ? [`/commande/${order.id}`] : []),
    ...(quote ? [`/devis/${quote.token}`] : []),
  ];

  const pages = [...staticRoutes, ...dynamicRoutes];
  const links = new Set<string>();
  for (const path of pages) {
    const { text } = await checkPage(path);
    for (const match of text.matchAll(/href="(\/[^"#?]*)/g)) {
      const href = match[1];
      if (!href.startsWith("/_next") && !href.startsWith("/api/")) links.add(href);
    }
  }

  const assetChecks = ["/brand/logo-mark.svg", "/icon.svg"].map(async (path) => {
    const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
    checks.push({ path, status: res.status, ok: res.status === 200, detail: res.headers.get("content-type") ?? undefined });
  });
  await Promise.all(assetChecks);

  const linkPaths = [...links].sort();
  for (const path of linkPaths) await checkPage(path);

  const protectedChecks = [
    ["/tour-de-controle", [307, 308]],
    ["/tour-de-controle/audit", [307, 308]],
    ["/espace", [307, 308]],
    ["/api/agents/runs", [401]],
    ["/api/agents/run", [401, 405]],
    ["/api/audit", [401]],
    ["/api/approvals/inexistant", [401, 405]],
  ] as const;
  for (const [path, allowed] of protectedChecks) {
    const res = await fetch(`${BASE}${path}`, { redirect: "manual", method: path.endsWith("/run") ? "POST" : "GET" });
    checks.push({ path, status: res.status, ok: (allowed as readonly number[]).includes(res.status), detail: "accès protégé" });
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\nScan ${BASE} — ${checks.length} vérifications, ${failed.length} échec(s)\n`);
  for (const c of checks) {
    console.log(`${c.ok ? "✓" : "✗"} ${String(c.status).padEnd(3)} ${c.path}${c.detail ? ` — ${c.detail}` : ""}`);
  }
  await db.$disconnect();
  if (failed.length > 0) process.exit(1);
}

main().catch(async (error) => {
  console.error("Scan interrompu :", error);
  await db.$disconnect();
  process.exit(1);
});
