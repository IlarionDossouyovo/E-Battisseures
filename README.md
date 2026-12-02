# E-Bâtisseurs by ELECTRON

Plateforme SaaS + e-commerce BTP pour le Bénin : catalogue matériaux, devis, commandes, paiement Mobile Money, gestion de chantiers, documents et agents IA sous contrôle du fondateur.

Application Next.js 15 (App Router) + PostgreSQL/Prisma, interface française, thème clair/sombre, responsive.

## Démarrage rapide

```bash
npm install
cp .env.example .env          # renseigner DATABASE_URL, AUTH_SECRET, TOTP_ENCRYPTION_KEY…
npm run db:push               # créer le schéma
npm run db:seed               # catalogue, dépôts, comptes de démonstration, agents
npm run dev                   # http://localhost:3000
```

Production locale :

```bash
npm run build && npm start
```

## Comptes de démonstration

Connexion par code TOTP à 6 chiffres (`/connexion`).

| Rôle | E-mail | Secret TOTP |
| --- | --- | --- |
| Fondateur | `fondateur@electron.bj` | `FOUNDER_TOTP_SECRET` du `.env` |
| Admin | `admin@electron.bj` | `JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP` |
| Manager | `manager@electron.bj` | idem |
| Vendeur | `vendeur@electron.bj` | idem |
| Magasinier | `magasinier@electron.bj` | idem |
| Livreur | `livreur@electron.bj` | idem |
| Comptable | `comptable@electron.bj` | idem |
| Support | `support@electron.bj` | idem |
| Client Pro | `client.pro@btpseme.bj` | idem |
| Client particulier | `client@electron.bj` | idem |

Générer le code courant du fondateur :

```bash
npm run totp
```

Le domaine agents (`/tour-de-controle`, `/api/agents/*`, `/api/approvals`, `/api/audit`) est réservé au rôle `FOUNDER`. Tout autre rôle reçoit un 403, l'événement est audité et une alerte critique est créée.

## Parcours fonctionnels

- **Boutique** : accueil éditorial, catalogue filtrable/recherchable, fiches produit avec paliers dégressifs, panier persistant, checkout invité ou connecté.
- **Devis** : génération instantanée, page partageable avec lien WhatsApp, conversion en commande.
- **Commande & paiement** : calcul serveur des prix et de la TVA, réservation de stock, paiement Mobile Money (adaptateur mock en local, webhooks signés HMAC), facture automatique, page de suivi avec timeline.
- **Estimation chantier** : upload photo/plan/PDF, contrôle MIME et taille, stockage privé, extraction structurée, score de confiance, validation humaine obligatoire sous le seuil.
- **Espace client** : commandes, projets, devis, parrainage.
- **Pro & chantiers** : compte entreprise, encours, prix négociés, multi-utilisateurs.
- **Tour de contrôle** : KPI 30 jours, alertes, approbations, journal d'audit chaîné, kill switch, console agents.
- **Agents IA** : 11 agents (ventes, achats, stock, finance, RH, marketing, juridique, support, logistique, qualité, orchestration). Réponses sourcées sur les données réelles, actions à impact en attente d'approbation explicite.
- **SEO & légal** : pages catégorie/ville, sitemap, robots, CGV, confidentialité, mentions légales.
- **Parrainage** : code personnel, récompense à la première commande payée, classement.

## Sécurité

- Sessions signées HttpOnly + TOTP obligatoire ; passkeys WebAuthn disponibles.
- `step-up` (ré-authentification forte, 5 min) requis pour les actions sensibles (approbations, kill switch).
- Prix, stocks et totaux toujours recalculés côté serveur.
- Journal d'audit chaîné par hash, alertes critiques, limitation de débit sur les routes d'authentification.
- Agents isolés : pas d'accès SQL libre, outils métier typés, contenu externe traité comme donnée (anti-injection), plafonds de montant, kill switch.
- Secrets TOTP chiffrés au repos (`TOTP_ENCRYPTION_KEY`).

## API principale

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | Santé API + base |
| GET | `/api/catalogue/search` | Recherche produits |
| POST | `/api/quotes` | Créer un devis |
| POST | `/api/orders` | Créer une commande |
| POST | `/api/payments/initiate` | Initier un paiement |
| POST | `/api/payments/webhook/[provider]` | Webhook signé |
| POST | `/api/payments/mock/confirm` | Confirmation locale |
| POST | `/api/auth/register` · `/confirm` | Inscription + activation TOTP |
| POST | `/api/auth/login` · `/logout` · `/step-up` | Authentification |
| POST | `/api/agents/run` | Exécuter un agent (fondateur) |
| GET | `/api/agents/runs` | Historique + approbations |
| POST | `/api/agents/kill-switch` | Arrêt d'urgence (fondateur, step-up) |
| POST | `/api/approvals/[id]` | Approuver/rejeter (step-up) |
| GET | `/api/audit` | Journal d'audit (fondateur) |
| POST | `/api/documents/analyze` | Analyse de document |
| POST | `/api/projects` | Créer un projet |
| POST | `/api/reviews` | Déposer un avis |

## Tests

```bash
npm test          # tests unitaires (TOTP RFC 6238, monnaie, anti-injection, RBAC)
npm run lint      # vérification TypeScript
npm run smoke     # parcours HTTP complet (serveur démarré)
```

`npm run smoke` enchaîne : santé, recherche, devis, commande, paiement mock, connexion fondateur, permissions, exécution d'agent.

## Structure

```
app/                 routes App Router (pages + API)
components/          UI (header, panier, fiches, console agents…)
lib/                 domaine : catalogue, commandes, paiements, RBAC, audit, agents
prisma/              schéma et seed
scripts/             totp.ts, smoke.ts
tests/               vitest
```

## Services connectés

- **Base** : PostgreSQL managé Neon (`DATABASE_URL`), schéma synchronisé par `prisma db push`.
- **IA** : Gemini (`AI_PROVIDER=google`, modèle `gemini-3.1-flash-lite`), repli déterministe si l'API est indisponible.
- **E-mail** : Brevo, envoi réel des confirmations de commande et parrainages (`BREVO_API_KEY`, `BREVO_SENDER_EMAIL`).
- **Paiement** : simulateur tant que `PAYMENT_PROVIDER=mock` ; les connecteurs KKiaPay et FedaPay sont prêts, webhooks signés HMAC.

## Limites connues

- Aucune clé FedaPay/KKiaPay fournie : les paiements restent simulés.
- SMS et WhatsApp Cloud API ne sont pas encore branchés (Brevo couvre l'e-mail).
- Notifications temps réel (SSE) et application mobile non incluses.

## Déploiement Vercel

- **Production** : https://battisseurs-dossouyovoauguste-9539.vercel.app
- Projet Vercel `battisseurs`, framework Next.js, Node 22, build `prisma generate && next build`.
- Déploiement automatique à chaque push sur `main` (intégration GitHub).
- Variables configurées côté Vercel : base Neon, secrets d'authentification, Gemini, Brevo, `APP_URL`.
- `STORAGE_DIR=/tmp/storage` : les documents uploadés ne sont pas persistants sur Vercel.

## Mise en production

1. Renseigner toutes les variables du `.env.example` (secrets forts, `APP_URL` HTTPS).
2. `prisma migrate deploy` puis seed initial.
3. Brancher un fournisseur de paiement et configurer les webhooks.
4. Configurer un stockage objet privé pour les documents et un antivirus.
5. Activer les sauvegardes PostgreSQL et la rotation des secrets.
6. Remplacer le simulateur de paiement et vérifier le domaine d'envoi Brevo.
