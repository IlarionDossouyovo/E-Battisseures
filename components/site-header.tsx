"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { BrandLockup } from "./brand-logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { useCart } from "./cart-provider";

type SessionUser = { id: string; email: string; name: string; role: string };

function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.find((part) => /[a-zà-ÿ]/.test(part)) ?? parts[0] ?? name;
}

export function SiteHeader() {
  const { count, ready } = useCart();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setUser(data.authenticated ? data.user : null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl"
      style={{ background: "color-mix(in srgb, var(--bg) 86%, transparent)" }}
    >
      <div className="container-ebat flex h-16 items-center gap-4">
        <Link href="/" className="shrink-0" aria-label="E-Bâtisseurs — accueil">
          <BrandLockup size={36} />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          <Link href="/catalogue" className="btn btn-ghost btn-sm">Catalogue</Link>
          <Link href="/metiers" className="btn btn-ghost btn-sm">Métiers</Link>
          <Link href="/blog" className="btn btn-ghost btn-sm">Blog</Link>
          <Link href="/estimation" className="btn btn-ghost btn-sm">Estimation</Link>
          <Link href="/chantiers" className="btn btn-ghost btn-sm">Pro</Link>
          {user?.role === "FOUNDER" && (
            <Link href="/tour-de-controle" className="btn btn-ghost btn-sm" style={{ color: "var(--accent-strong)" }}>
              <Icon name="chart" size={15} /> Tour de contrôle
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link href="/catalogue" className="btn btn-ghost !p-2 lg:hidden" aria-label="Rechercher">
            <Icon name="search" size={19} />
          </Link>
          <Link href="/installer" className="btn btn-ghost !p-2" aria-label="Installer l'application" title="Installer l'application">
            <Icon name="download" size={18} />
          </Link>
          <LanguageSwitcher />
          <ThemeToggle />
          <Link href="/panier" className="btn btn-ghost !p-2 relative" aria-label="Panier">
            <Icon name="cart" size={19} />
            {ready && count > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link href="/espace" className="btn btn-sm hidden xl:inline-flex">
                <Icon name="home" size={15} /> Mon espace
              </Link>
            <div className="relative">
              <button type="button" onClick={() => setOpen(!open)} className="btn btn-sm gap-2">
                <Icon name="user" size={15} />
                <span className="hidden max-w-28 truncate sm:inline">{shortName(user.name)}</span>
              </button>
              {open && (
                <div className="surface absolute right-0 top-12 w-60 overflow-hidden p-1.5 fade-up" style={{ zIndex: 50 }}>
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs muted">{user.email}</p>
                    <span className="badge badge-accent mt-2">{user.role}</span>
                  </div>
                  <div className="divider my-1" />
                  <Link href="/espace" className="btn btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>
                    <Icon name="user" size={15} /> Mon espace
                  </Link>
                  {user.role === "FOUNDER" && (
                    <Link href="/tour-de-controle" className="btn btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>
                      <Icon name="chart" size={15} /> Tour de contrôle
                    </Link>
                  )}
                  <button type="button" onClick={logout} className="btn btn-ghost w-full !justify-start">
                    <Icon name="logout" size={15} /> Déconnexion
                  </button>
                </div>
              )}
            </div>
            </div>
          ) : (
            <Link href="/connexion" className="btn btn-primary btn-sm">Connexion</Link>
          )}
        </div>
      </div>
    </header>
  );
}
