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
- `npm run scan` vérifie désormais 231 contrôles (statiques, produits, catégories, sous-catégories, métiers, blog, installer, simulateur, villes, commande, devis), les assets PWA, le QR SVG, le manifest et les accès protégés. Base : `SCAN_BASE_URL`.
- `npm run pages:audit` inventorie les 33 fichiers `page.tsx` (26 statiques, 7 dynamiques), teste chaque page statique et vérifie que tous les liens des en-têtes/pieds de page pointent vers une page existante. Base : `SCAN_BASE_URL`.
- `npm run smoke` couvre santé, catalogue, devis, commande, paiement mock, session, login fondateur TOTP, permissions, run agent et refus ADMIN sur les agents. Nettoyer les commandes/devis `Smoke Test` après.
- `npm run agents:audit` vérifie que les 11 agents en base correspondent au registre (mission, autonomie, budget, outils whitelistés, actifs, aucun agent hors registre).
- WhatsApp : `WHATSAPP_NUMBER=2290197700347` (fondateur) ; `env.whatsappConfigured` est vrai. Les liens `wa.me` utilisent ce numéro et les CTA retombent sur l'e-mail Brevo si le numéro manque.
- Accès fondateur validé en direct : ADMIN reçoit 403 `NOT_FOUNDER` sur `/api/agents/*` et `/api/audit`, et 307 vers `/espace?acces=refuse` sur `/tour-de-controle`.


## Catalogue, métiers, blog et PWA (2026-12-02)

- Catégories : relation self `Category.children` (`ProductCategory`) et `Category.subcategoryProducts` (`ProductSubcategory`). `listCategories()` ne renvoie que les parents, avec `children` et `_count.subcategoryProducts`.
- `Product.subcategoryId` est optionnel ; le seed affecte chaque produit à une sous-catégorie. Filtre : `/catalogue?categorie=...&sous-categorie=...`.
- Pages métiers : `lib/trades.ts` (11 métiers, 33 templates, services, process, FAQ), hub `/metiers`, détail `/metiers/[slug]` en `force-dynamic`.
- Blog : `lib/blog.ts` (7 articles), `/blog` avec filtre `?categorie=`, article `/blog/[slug]` statique. JSON-LD Article/FAQ/Service et canonical via `env.appUrl`.
- PWA : `app/manifest.ts`, `public/sw.js`, `components/pwa-register.tsx`, `components/install-button.tsx`, page `/installer` avec QR généré par `lib/qr.ts`. Le QR utilise `x-forwarded-host`/`host` de la requête (pas `APP_URL`), donc il suit le domaine courant.
- Icônes PWA générées avec `sharp` dans `public/brand/` (`icon-192`, `icon-512`, `icon-1024`, `apple-touch-icon`, `icon-maskable-512`).
- Tests : `tests/content.test.ts` (intégrité métiers/blog) et `tests/qr.test.ts` (SVG QR).

## Authentification et page fondateur (2026-12-02)

- `lib/password.ts` : hachage scrypt (N=16384, r=8, p=1, sel 16 octets, clé 64 octets) avec comparaison `timingSafeEqual`. Ne jamais stocker ni journaliser un mot de passe en clair.
- `POST /api/auth/login` accepte soit `password`, soit `code` TOTP. Les comptes sans `passwordHash` utilisent le code TOTP ; les comptes avec hash utilisent le mot de passe. Passkey reste disponible.
- Cinq échecs verrouillent le compte 15 minutes ; chaque échec/succès est journalisé et une alerte de connexion est créée.
- La page `/connexion` propose trois onglets : Mot de passe, Code TOTP, Passkey. Elle redirige le fondateur vers `/tour-de-controle` et les autres vers `/espace`, avec protection contre les redirections ouvertes via `next`.
- Le compte fondateur est identifié par `role = FOUNDER` en base. `prisma/seed.ts` met à jour l'email existant et n'ajoute un `passwordHash` que si `FOUNDER_PASSWORD` est défini. Le mot de passe réel ne doit figurer que dans `.env` (ignoré par Git) ou dans le gestionnaire de secrets Vercel.
- Les actions sensibles du fondateur (approbations, kill switch) exigent toujours un step-up TOTP frais, même après connexion par mot de passe.


## Thème, i18n et espace client/staff (2026-12-02)

- Thème : variables CSS dans `app/globals.css` (`--bg`, `--surface`, `--text`, `--accent`, `--accent-strong`, `--line`), palette laiton/encre, mode clair et sombre via `components/theme-toggle.tsx` (localStorage `ebat_theme`).
- Langues : `lib/languages.ts` (15 langues, détection pays `COUNTRY_LANGUAGE`, `detectLanguage`). Le middleware écrit `ebat_lang` ; le client pose `googtrans=/fr/<lang>` et charge Google Translate. Les éléments de marque utilisent `notranslate`.
- Le bandeau Google Translate est masqué (CSS + nettoyage JS) ; ne pas réintroduire `googtrans` côté serveur (Next encode la valeur et casse le format attendu `/fr/en`).
- Espace : `lib/dashboard.ts` sépare `client` et `staff` ; `isStaffRole()` inclut FOUNDER/ADMIN/MANAGER/SALES/WAREHOUSE/DRIVER/ACCOUNTANT/SUPPORT (pas SUPPLIER, qui garde l'espace client). Pages `app/espace/*`, composants `components/dashboard/*`.
- Mutations opérationnelles : `POST /api/orders/[id]/status`, `/api/deliveries/[id]/status`, `/api/invoices/[id]/status`, `/api/stock/[id]/adjust`. Chaque route vérifie la session, le rôle et journalise via `appendAudit`.
- Statuts commande : `PENDING`, `CONFIRMED`, `PREPARING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED` (l'UI et l'API doivent rester alignées).
