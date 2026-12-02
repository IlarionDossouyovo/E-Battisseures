import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "E-Bâtisseurs by ELECTRON",
    short_name: "E-Bâtisseurs",
    description:
      "Matériaux BTP, outillage et finitions au Bénin. Catalogue, devis, livraison chantier et suivi de commande.",
    id: "/",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0e12",
    theme_color: "#0b0e12",
    lang: "fr",
    dir: "ltr",
    categories: ["shopping", "business", "productivity"],
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/brand/icon-1024.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Catalogue", short_name: "Catalogue", url: "/catalogue", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
      { name: "Estimation chantier", short_name: "Estimation", url: "/estimation", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
      { name: "Mon espace", short_name: "Espace", url: "/espace", icons: [{ src: "/brand/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
