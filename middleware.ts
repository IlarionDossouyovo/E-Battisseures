import { NextResponse, type NextRequest } from "next/server";
import { detectLanguage, normalizeLanguage } from "@/lib/languages";

const SESSION_COOKIE = "ebat_session";
const LANGUAGE_COOKIE = "ebat_lang";
const TRANSLATE_COOKIE = "googtrans";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Première barrière : rejet rapide des requêtes non authentifiées vers le domaine fondateur.
 * L'autorisation réelle (rôle FOUNDER) est vérifiée côté serveur avec la base, à chaque requête.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectedPrefixes = ["/tour-de-controle", "/api/agents", "/api/approvals", "/api/audit", "/espace"];
  const needsAuth = protectedPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (needsAuth && !request.cookies.get(SESSION_COOKIE)?.value) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  if (pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store");
  }
  if (pathname.startsWith("/tour-de-controle")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  if (!pathname.startsWith("/api/")) {
    const existing = normalizeLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value);
    const language = existing ?? detectLanguage(
      request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry"),
      request.headers.get("accept-language"),
    );

    if (!existing) {
      response.cookies.set(LANGUAGE_COOKIE, language, { path: "/", maxAge: COOKIE_MAX_AGE, sameSite: "lax" });
    }

    if (language === "fr" && request.cookies.get(TRANSLATE_COOKIE)) {
      response.cookies.delete(TRANSLATE_COOKIE);
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
