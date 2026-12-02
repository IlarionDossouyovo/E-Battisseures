import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "ebat_session";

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
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
