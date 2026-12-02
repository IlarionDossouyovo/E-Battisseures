import "dotenv/config";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const BASE = process.env.SCAN_BASE_URL ?? process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const APP_DIR = join(process.cwd(), "app");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function routeOf(file: string) {
  const parts = relative(APP_DIR, file).split(sep);
  parts.pop();
  const route = `/${parts.join("/")}`;
  return route === "/" ? "/" : route.replace(/\/$/, "");
}

const pageFiles = walk(APP_DIR).filter((file) => file.endsWith(`${sep}page.tsx`));
const routes = [...new Set(pageFiles.map(routeOf))].sort();
const dynamicRoutes = routes.filter((route) => route.includes("["));
const staticRoutes = routes.filter((route) => !route.includes("["));

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  for (const route of staticRoutes) {
    const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
    const ok = res.status < 500 && res.status !== 404;
    check(`Page ${route}`, ok, `HTTP ${res.status}`);
  }

  for (const file of ["components/site-header.tsx", "components/site-footer.tsx"]) {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    const links = [...source.matchAll(/href="(\/[^"#?]*)/g)].map((match) => match[1]);
    for (const link of new Set(links)) {
      if (link.startsWith("/api/") || link.includes("[")) continue;
      const target = link === "/" ? "/" : link.replace(/\/$/, "");
      check(`Lien ${file} → ${target}`, staticRoutes.includes(target));
    }
  }

  console.log(`\nPages : ${routes.length} fichiers (${staticRoutes.length} statiques, ${dynamicRoutes.length} dynamiques).`);
  for (const route of dynamicRoutes) console.log(`  dynamique ${route}`);
  console.log(failures === 0 ? "Audit des pages : OK" : `Audit des pages : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("Audit des pages interrompu :", error);
  process.exit(1);
});
