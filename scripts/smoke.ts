import "dotenv/config";
import { totp } from "../lib/totp";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
let cookie = "";
let failures = 0;

function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function api(path: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
      ...(init.headers ?? {}),
    },
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const text = await res.text();
  let body: any = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

async function main() {
  const health = await api("/api/health");
  check("Santé API + base", health.status === 200 && health.body?.database === "ok", `latence ${health.body?.latencyMs} ms`);

  const search = await api("/api/catalogue/search?q=ciment");
  const product = search.body?.items?.[0];
  check("Recherche catalogue", search.status === 200 && Boolean(product), `${search.body?.total} résultats`);

  if (product) {
    const quote = await api("/api/quotes", {
      method: "POST",
      body: JSON.stringify({ items: [{ productId: product.id, quantity: 12 }], customerName: "Smoke Test" }),
    });
    check("Création de devis", quote.status === 201 && quote.body?.token, quote.body?.number);

    const order = await api("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        items: [{ productId: product.id, quantity: 2 }],
        customerName: "Smoke Test",
        customerPhone: "+22997000000",
        deliveryAddress: "Chantier smoke, Cotonou",
        deliveryCity: "Cotonou",
        paymentMethod: "MOBILE_MONEY",
      }),
    });
    check("Création de commande", order.status === 201 && order.body?.orderId, order.body?.number);

    if (order.body?.checkoutUrl) {
      const ref = decodeURIComponent(new URL(order.body.checkoutUrl, BASE).searchParams.get("ref") ?? "");
      const paid = await api("/api/payments/mock/confirm", {
        method: "POST",
        body: JSON.stringify({ idempotencyKey: ref }),
      });
      check("Paiement Mobile Money (mock)", paid.status === 200 && paid.body?.paid === true, paid.body?.orderId);
    }
  }

  const anonymous = await api("/api/auth/session");
  check("Session anonyme", anonymous.body?.authenticated === false);

  if (process.env.FOUNDER_PASSWORD) {
    const passwordLogin = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: process.env.FOUNDER_EMAIL, password: process.env.FOUNDER_PASSWORD }),
    });
    check("Connexion fondateur (mot de passe)", passwordLogin.status === 200 && passwordLogin.body?.user?.role === "FOUNDER");
  }

  const secret = process.env.FOUNDER_TOTP_SECRET;
  if (secret) {
    const login = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: process.env.FOUNDER_EMAIL ?? "fondateur@electron.bj", code: totp(secret) }),
    });
    check("Connexion fondateur (TOTP)", login.status === 200 && login.body?.user?.role === "FOUNDER");

    const session = await api("/api/auth/session");
    check("Permissions fondateur", session.body?.authenticated === true && session.body?.user?.permissions?.includes("agents:access"));

    const agent = await api("/api/agents/run", { method: "POST", body: JSON.stringify({ message: "Quelles références sont en rupture ?" }) });
    check("Agent IA + sources", agent.status === 200 && typeof agent.body?.answer === "string" && agent.body?.sources?.length > 0);

    const runs = await api("/api/agents/runs");
    check("Journal agents accessible au fondateur", runs.status === 200 && Array.isArray(runs.body?.runs));

    for (const path of ["/espace", "/espace/commandes", "/espace/devis", "/espace/operations", "/espace/finance", "/espace/equipe"]) {
      const page = await fetch(`${BASE}${path}`, { headers: cookie ? { Cookie: cookie } : {}, redirect: "manual" });
      check(`Tableau de bord ${path}`, page.status === 200, `HTTP ${page.status}`);
    }

    const adminLogin = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@electron.bj", code: totp(process.env.DEMO_TOTP_SECRET ?? "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP") }),
    });
    check("Connexion ADMIN (démo)", adminLogin.status === 200 && adminLogin.body?.user?.role === "ADMIN");
    const forbidden = await api("/api/agents/runs");
    check("Agents refusés hors fondateur", forbidden.status === 403);

    const clientLogin = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "client@electron.bj", code: totp(process.env.DEMO_TOTP_SECRET ?? "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP") }),
    });
    check("Connexion client (démo)", clientLogin.status === 200 && clientLogin.body?.user?.role === "CLIENT_PARTICULIER");
    const clientSpace = await fetch(`${BASE}/espace`, { headers: cookie ? { Cookie: cookie } : {}, redirect: "manual" });
    check("Tableau de bord client", clientSpace.status === 200, `HTTP ${clientSpace.status}`);
    const clientProjects = await fetch(`${BASE}/espace/projets`, { headers: cookie ? { Cookie: cookie } : {}, redirect: "manual" });
    check("Projets client", clientProjects.status === 200, `HTTP ${clientProjects.status}`);
    const clientFinance = await fetch(`${BASE}/espace/finance`, { headers: cookie ? { Cookie: cookie } : {}, redirect: "manual" });
    check("Finance refusée au client", [307, 308].includes(clientFinance.status), `HTTP ${clientFinance.status}`);
  } else {
    check("Connexion fondateur", false, "FOUNDER_TOTP_SECRET absent");
  }

  console.log(failures === 0 ? "\nSmoke test réussi." : `\n${failures} vérification(s) en échec.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("Smoke test interrompu :", error);
  process.exit(1);
});
