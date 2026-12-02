# Connaissances dépôt — E-Bâtisseurs by ELECTRON

## Stack

- Next.js 15 App Router, React 19, TypeScript strict, Tailwind v4 (CSS-first dans `app/globals.css`).
- PostgreSQL + Prisma 6 (`prisma/schema.prisma`, seed `prisma/seed.ts`).
- Vitest pour les tests unitaires ; script `scripts/smoke.ts` pour l'E2E HTTP.

## Commandes

- `npm run dev` / `npm run build` / `npm start` (port 3000).
- `npm run db:push`, `npm run db:seed`, `npm run db:reset`.
- `npm run lint` = `tsc --noEmit`.
- `npm test` = vitest.
- `npm run totp` affiche le code TOTP courant du fondateur.

## Conventions

- Tout est en français (UI, messages d'erreur, libellés).
- Les montants sont en FCFA entiers ; utiliser `lib/money.ts` (`computeTotals`, `formatXof`, `deliveryFeeXof`).
- Les libellés d'énumérations passent par `lib/labels.ts` et `lib/units.ts`, jamais d'enum brut dans l'UI.
- Les routes API renvoient des erreurs via `lib/http.ts` (`errorResponse`) et `forbiddenResponse` conserve `code` (`STEP_UP_REQUIRED`, `NOT_FOUNDER`).
- Les pages qui lisent la base sont `dynamic = "force-dynamic"` (pas de prérendu avec données).
- Les composants client qui utilisent `useSearchParams` sont enveloppés dans `<Suspense>`.

## Sécurité

- Domaine agents réservé au fondateur : `requireFounder`, `requireFounderStepUp`.
- Approbations et kill switch exigent un step-up frais (5 min).
- Contenu externe : `lib/injection.ts` (scan + wrap) avant tout passage au modèle.
- Audit chaîné : `lib/audit.ts` ; ne jamais contourner `appendAudit` sur une action sensible.

## Pièges connus

- Ne pas redémarrer `next start` sans tuer l'ancien processus : sinon l'ancien serveur garde le port et sert des chunks obsolètes (erreur client « Application error »).
- Après un rebuild, vérifier que le hash de chunk référencé dans le HTML existe bien dans `.next/static/chunks/app/...`.
- `file_editor` échoue si le dossier parent n'existe pas : créer avec `mkdir -p` d'abord.
- Le seed est idempotent (upsert) mais recrée des commandes de démonstration seulement si absentes.

## Déploiement

- Vercel projet `battisseurs` (équipe `team_8CTGirwmwkNXnaQdguhGFuc3`), production : https://battisseurs-dossouyovoauguste-9539.vercel.app
- Auto-deploy GitHub sur `main` ; build `prisma generate && next build`, Node 22.
- Prisma exige `binaryTargets = ["native", "rhel-openssl-3.0.x"]` pour les fonctions Vercel.
- Variables d'environnement à maintenir dans Vercel : `DATABASE_URL` (Neon pooled), `AUTH_SECRET`, `TOTP_ENCRYPTION_KEY`, `FOUNDER_*`, `WEBAUTHN_*`, `GOOGLE_AI_*`, `BREVO_*`, `STORAGE_DIR=/tmp/storage`.
- Après modification d'une variable Vercel, redéployer pour la prendre en compte.

## Tunnel d'achat (vérifié en production, commit `a66ee14`)

- Récapitulatif : la livraison est calculée par `deliveryFeeXof(city, subtotal)` (5 000 FCFA Cotonou/Calavi/Porto-Novo, 15 000 ailleurs, offerte dès 500 000). Le total affiché doit toujours égaler celui de la commande créée.
- Le panier est vidé après création réussie de la commande (`useCart().clear()`), pas après paiement.
- L'e-mail est facultatif : le client envoie `undefined` si vide, et l'API normalise `""` en `undefined` (sinon Zod `.email()` rejette la commande).
- Les libellés d'énumération passent par `lib/labels.ts` (noms Prisma exacts : `BANK_TRANSFER`, `INSTALLMENT`, `PLANNED`).

## Audit, scan et fondateur (vérifié localement, 2026-12-02)

- `AuditLog.seq` (autoincrement) ordonne la chaîne ; ne jamais trier par `createdAt` seul (collisions à la milliseconde).
- Le hash couvre un JSON canonique (`canonicalJson`) : JSONB réordonne les clés de `metadata`, donc `JSON.stringify(metadata)` brut casse la chaîne.
- `scripts/repair-audit.ts` recalcule les hashes existants après un changement de canonicalisation ; à lancer serveur arrêté.
- `npm run scan` vérifie désormais 210 routes (statiques, produits, catégories, sous-catégories, métiers, blog, installer, villes, commande, devis), les assets PWA, le QR SVG, le manifest et les accès protégés. Base : `SCAN_BASE_URL`.
- `npm run smoke` couvre santé, catalogue, devis, commande, paiement mock, session, login fondateur TOTP, permissions, run agent et refus ADMIN sur les agents. Nettoyer les commandes/devis `Smoke Test` après.
- `npm run agents:audit` vérifie que les 11 agents en base correspondent au registre (mission, autonomie, budget, outils whitelistés, actifs, aucun agent hors registre).
- WhatsApp : `WHATSAPP_NUMBER` est un placeholder (`22990000000`). `env.whatsappConfigured` masque le lien et propose l'e-mail Brevo tant qu'aucun numéro réel n'est fourni.
- Accès fondateur validé en direct : ADMIN reçoit 403 `NOT_FOUNDER` sur `/api/agents/*` et `/api/audit`, et 307 vers `/espace?acces=refuse` sur `/tour-de-controle`.


## Catalogue, métiers, blog et PWA (2026-12-02)

- Catégories : relation self `Category.children` (`ProductCategory`) et `Category.subcategoryProducts` (`ProductSubcategory`). `listCategories()` ne renvoie que les parents, avec `children` et `_count.subcategoryProducts`.
- `Product.subcategoryId` est optionnel ; le seed affecte chaque produit à une sous-catégorie. Filtre : `/catalogue?categorie=...&sous-categorie=...`.
- Pages métiers : `lib/trades.ts` (11 métiers, 33 templates, services, process, FAQ), hub `/metiers`, détail `/metiers/[slug]` en `force-dynamic`.
- Blog : `lib/blog.ts` (7 articles), `/blog` avec filtre `?categorie=`, article `/blog/[slug]` statique. JSON-LD Article/FAQ/Service et canonical via `env.appUrl`.
- PWA : `app/manifest.ts`, `public/sw.js`, `components/pwa-register.tsx`, `components/install-button.tsx`, page `/installer` avec QR généré par `lib/qr.ts`. Le QR utilise `x-forwarded-host`/`host` de la requête (pas `APP_URL`), donc il suit le domaine courant.
- Icônes PWA générées avec `sharp` dans `public/brand/` (`icon-192`, `icon-512`, `icon-1024`, `apple-touch-icon`, `icon-maskable-512`).
- Tests : `tests/content.test.ts` (intégrité métiers/blog) et `tests/qr.test.ts` (SVG QR).
