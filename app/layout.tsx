import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PwaRegister } from "@/components/pwa-register";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: {
    default: "E-Bâtisseurs by ELECTRON — Matériaux BTP au Bénin, livrés sur chantier",
    template: "%s | E-Bâtisseurs",
  },
  description:
    "Catalogue complet de matériaux de construction, outillage et finitions. Prix en FCFA, stock par dépôt, paiement Mobile Money et livraison sur chantier au Bénin.",
  applicationName: "E-Bâtisseurs",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/apple-touch-icon.png",
    shortcut: "/brand/icon-192.png",
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "E-Bâtisseurs" },
  keywords: ["matériaux construction Bénin", "ciment Cotonou", "BTP FCFA", "livraison chantier", "Mobile Money"],
  openGraph: {
    title: "E-Bâtisseurs by ELECTRON",
    description: "Construisez sans rupture. Matériaux BTP, livraison chantier, prix FCFA.",
    type: "website",
    locale: "fr_BJ",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1015" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem('ebat_theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" translate="yes" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <CartProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <PwaRegister />
        </CartProvider>
      </body>
    </html>
  );
}
