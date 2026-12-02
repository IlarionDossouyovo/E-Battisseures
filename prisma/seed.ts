import "dotenv/config";
import { PrismaClient, type Unit } from "@prisma/client";
import { encryptSecret } from "../lib/crypto";
import { totp } from "../lib/totp";
import { env } from "../lib/env";
import { AGENT_DEFINITIONS } from "../lib/agents/registry";
import { saveMemory } from "../lib/memory";

const db = new PrismaClient();

const DEMO_TOTP_SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";

const CATEGORIES: Array<{ slug: string; name: string; icon: string; description: string }> = [
  { slug: "gros-oeuvre", name: "Gros œuvre", icon: "brick", description: "Ciment, fer à béton, agrégats, parpaings" },
  { slug: "second-oeuvre", name: "Second œuvre", icon: "layers", description: "Cloisons, plâtre, isolation" },
  { slug: "plomberie-sanitaire", name: "Plomberie & sanitaire", icon: "drop", description: "Tuyaux, robinetterie, sanitaires" },
  { slug: "electricite", name: "Électricité", icon: "bolt", description: "Câbles, tableaux, appareillage" },
  { slug: "carrelage-revetements", name: "Carrelage & revêtements", icon: "grid", description: "Carrelage, faïence, parquet" },
  { slug: "peinture", name: "Peinture", icon: "brush", description: "Peintures, enduits, vernis" },
  { slug: "menuiserie", name: "Menuiserie", icon: "door", description: "Bois, portes, fenêtres, aluminium" },
  { slug: "toiture", name: "Toiture", icon: "roof", description: "Tôles, tuiles, étanchéité" },
  { slug: "outillage", name: "Outillage", icon: "tool", description: "Outils professionnels et consommables" },
  { slug: "quincaillerie", name: "Quincaillerie", icon: "nut", description: "Visserie, serrurerie, fixation" },
  { slug: "securite-chantier", name: "Sécurité chantier", icon: "helmet", description: "EPI, signalisation, protection" },
  { slug: "finitions-decoration", name: "Finitions & décoration", icon: "sparkle", description: "Moulures, luminaires, accessoires" },
];

type SeedProduct = [name: string, slugCategory: string, unit: Unit, price: number, brand: string, featured?: boolean];

const PRODUCTS: SeedProduct[] = [
  ["Ciment CEM II 42,5 — sac 50 kg", "gros-oeuvre", "SAC", 5200, "Dangote", true],
  ["Ciment CEM I 52,5 — sac 50 kg", "gros-oeuvre", "SAC", 6100, "CIMBENIN", true],
  ["Fer à béton HA 8 mm — barre 12 m", "gros-oeuvre", "UNITE", 3900, "Aciéries du Bénin", true],
  ["Fer à béton HA 10 mm — barre 12 m", "gros-oeuvre", "UNITE", 5900, "Aciéries du Bénin"],
  ["Fer à béton HA 12 mm — barre 12 m", "gros-oeuvre", "UNITE", 8400, "Aciéries du Bénin"],
  ["Parpaing creux 15x20x40", "gros-oeuvre", "UNITE", 350, "Local"],
  ["Sable de rivière lavé", "gros-oeuvre", "M3", 12000, "Local", true],
  ["Gravier concassé 5/15", "gros-oeuvre", "M3", 18500, "Local"],
  ["Brique creuse 10x20x40", "second-oeuvre", "UNITE", 420, "Local"],
  ["Carreau de plâtre 250x120x10", "second-oeuvre", "UNITE", 4500, "Placo"],
  ["Sac de plâtre 40 kg", "second-oeuvre", "SAC", 4800, "Knauf"],
  ["Laine de verre 100 mm — rouleau 10 m²", "second-oeuvre", "M2", 9500, "Isover"],
  ["Tube PVC pression 32 mm — 4 m", "plomberie-sanitaire", "UNITE", 4800, "Nicoll"],
  ["Tube PVC évacuation 100 mm — 4 m", "plomberie-sanitaire", "UNITE", 7200, "Nicoll"],
  ["Robinet mitigeur lavabo chromé", "plomberie-sanitaire", "UNITE", 24500, "Grohe", true],
  ["WC complet à poser avec réservoir", "plomberie-sanitaire", "UNITE", 89000, "Cersanit"],
  ["Chauffe-eau électrique 100 L", "plomberie-sanitaire", "UNITE", 165000, "Ariston"],
  ["Câble électrique H07V-U 2,5 mm² — 100 m", "electricite", "UNITE", 42000, "Prysmian", true],
  ["Câble électrique H07V-U 1,5 mm² — 100 m", "electricite", "UNITE", 28000, "Prysmian"],
  ["Tableau électrique 24 modules", "electricite", "UNITE", 38500, "Schneider"],
  ["Disjoncteur différentiel 30 mA 40 A", "electricite", "UNITE", 22500, "Schneider"],
  ["Prise 2P+T encastrée blanche", "electricite", "UNITE", 3200, "Legrand"],
  ["Carrelage grès cérame 60x60 — m²", "carrelage-revetements", "M2", 8900, "Ceramica", true],
  ["Carrelage grès cérame 30x30 — m²", "carrelage-revetements", "M2", 5400, "Ceramica"],
  ["Faïence murale 25x40 — m²", "carrelage-revetements", "M2", 6200, "Ceramica"],
  ["Parquet stratifié chêne 8 mm — m²", "carrelage-revetements", "M2", 11500, "Tarkett"],
  ["Peinture acrylique blanche mate 20 L", "peinture", "UNITE", 34500, "Astral", true],
  ["Peinture glycéro satinée 5 L", "peinture", "UNITE", 18500, "Tollens"],
  ["Enduit de lissage 25 kg", "peinture", "SAC", 8900, "Toupret"],
  ["Vernis polyuréthane 5 L", "peinture", "UNITE", 26500, "V33"],
  ["Planche de coffrage 2,5 m", "menuiserie", "UNITE", 6500, "Local"],
  ["Porte intérieure isoplane 80 cm", "menuiserie", "UNITE", 45000, "Local"],
  ["Fenêtre aluminium vitrée 120x120", "menuiserie", "UNITE", 125000, "Local", true],
  ["Tôle bac acier 0,5 mm — ml", "toiture", "ML", 7800, "Steelco"],
  ["Tôle ondulée galvanisée 2 m", "toiture", "UNITE", 9500, "Steelco", true],
  ["Faîtière métallique 2 m", "toiture", "UNITE", 6200, "Steelco"],
  ["Membrane d'étanchéité bitumineuse 10 m²", "toiture", "M2", 4800, "Soprema"],
  ["Perforateur SDS 800 W", "outillage", "UNITE", 145000, "Bosch", true],
  ["Meuleuse d'angle 125 mm 900 W", "outillage", "UNITE", 68000, "Makita"],
  ["Niveau laser croix rouge", "outillage", "UNITE", 89000, "Bosch"],
  ["Disque diamant 125 mm béton", "outillage", "UNITE", 8500, "Makita"],
  ["Vis à bois 5x80 — boîte 100", "quincaillerie", "UNITE", 4500, "Spax"],
  ["Cheville nylon 8x60 — boîte 100", "quincaillerie", "UNITE", 3800, "Fischer"],
  ["Serrure encastrable 3 clés", "quincaillerie", "UNITE", 18500, "Vachette"],
  ["Casque de chantier ventilé", "securite-chantier", "UNITE", 6500, "3M", true],
  ["Chaussures de sécurité S3", "securite-chantier", "UNITE", 32000, "Cofra"],
  ["Gilet haute visibilité fluorescent", "securite-chantier", "UNITE", 4500, "3M"],
  ["Filet de protection chantier 1,5x5 m", "securite-chantier", "UNITE", 22500, "Local"],
  ["Spot LED encastrable 7 W", "finitions-decoration", "UNITE", 5500, "Philips", true],
  ["Moulure décorative plafond 2 m", "finitions-decoration", "UNITE", 3800, "Local"],
  ["Papier peint intissé — rouleau 5 m²", "finitions-decoration", "M2", 7800, "Casadeco"],
];

const SUPPLIERS = [
  { slug: "cimbénin-distribution", name: "CIMBÉNIN Distribution", city: "Cotonou", kyc: "VERIFIED", rate: 0.06 },
  { slug: "aciéries-benin", name: "Aciéries du Bénin", city: "Sèmè-Podji", kyc: "VERIFIED", rate: 0.05 },
  { slug: "steelco-toiture", name: "Steelco Toiture", city: "Porto-Novo", kyc: "VERIFIED", rate: 0.08 },
  { slug: "benin-sanitaire", name: "Bénin Sanitaire", city: "Cotonou", kyc: "VERIFIED", rate: 0.07 },
  { slug: "electro-pro-bj", name: "Électro Pro BJ", city: "Cotonou", kyc: "VERIFIED", rate: 0.06 },
  { slug: "outillage-plus", name: "Outillage Plus", city: "Abomey-Calavi", kyc: "PENDING", rate: 0.09 },
];

const WAREHOUSES = [
  { code: "COT", name: "Dépôt Cotonou — Akpakpa", city: "Cotonou", address: "Boulevard de la Marina, Akpakpa" },
  { code: "PNV", name: "Dépôt Porto-Novo", city: "Porto-Novo", address: "Route de Sakété, Porto-Novo" },
  { code: "ABC", name: "Dépôt Abomey-Calavi", city: "Abomey-Calavi", address: "Carrefour Zogbadjè" },
];

function code(prefix: string, n: number) {
  return `${prefix}-${String(n).padStart(4, "0")}`;
}

async function main() {
  console.log("→ Initialisation E-Bâtisseurs by ELECTRON");

  await db.setting.upsert({
    where: { key: "agents_enabled" },
    create: { key: "agents_enabled", value: true },
    update: {},
  });

  for (const def of AGENT_DEFINITIONS) {
    await db.agent.upsert({
      where: { key: def.key },
      create: {
        key: def.key,
        name: def.name,
        mission: def.mission,
        maxAutonomy: def.maxAutonomy,
        tools: def.tools,
        monthlyBudgetXof: def.monthlyBudgetXof,
      },
      update: { name: def.name, mission: def.mission, maxAutonomy: def.maxAutonomy, tools: def.tools },
    });
  }

  const categories = new Map<string, string>();
  for (const [index, category] of CATEGORIES.entries()) {
    const record = await db.category.upsert({
      where: { slug: category.slug },
      create: {
        slug: category.slug,
        name: category.name,
        icon: category.icon,
        description: category.description,
        position: index,
        seoTitle: `${category.name} au Bénin — prix FCFA | E-Bâtisseurs`,
        seoDescription: `Achetez ${category.name.toLowerCase()} au meilleur prix au Bénin. Livraison chantier à Cotonou, Porto-Novo et Abomey-Calavi.`,
      },
      update: { name: category.name, description: category.description, position: index },
    });
    categories.set(category.slug, record.id);
  }

  const suppliers = [];
  for (const supplier of SUPPLIERS) {
    suppliers.push(
      await db.supplier.upsert({
        where: { slug: supplier.slug },
        create: {
          slug: supplier.slug,
          name: supplier.name,
          city: supplier.city,
          country: "BJ",
          kycStatus: supplier.kyc as "VERIFIED" | "PENDING",
          commissionRate: supplier.rate,
          rating: 4 + Math.random(),
          leadTimeDays: 3 + Math.floor(Math.random() * 10),
          contactEmail: `contact@${supplier.slug}.bj`,
        },
        update: {},
      }),
    );
  }

  const warehouses = [];
  for (const warehouse of WAREHOUSES) {
    warehouses.push(
      await db.warehouse.upsert({
        where: { code: warehouse.code },
        create: warehouse,
        update: {},
      }),
    );
  }

  const products = [];
  for (const [index, [name, categorySlug, unit, price, brand, featured]] of PRODUCTS.entries()) {
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const supplier = suppliers[index % suppliers.length];
    const product = await db.product.upsert({
      where: { slug },
      create: {
        sku: code("SKU", index + 1),
        slug,
        name,
        description: `${name}. Produit professionnel sélectionné par E-Bâtisseurs pour les chantiers au Bénin. Stock disponible en dépôt, livraison sur chantier à Cotonou, Porto-Novo et Abomey-Calavi.`,
        categoryId: categories.get(categorySlug)!,
        supplierId: supplier.id,
        unit,
        brand,
        basePriceXof: price,
        taxRate: 0.18,
        imageHue: (index * 37) % 360,
        isFeatured: Boolean(featured),
        specs: { origine: "Bénin", garantie: "12 mois", conditionnement: unit },
      },
      update: { basePriceXof: price, isFeatured: Boolean(featured) },
    });
    products.push(product);

    if (index % 3 === 0) {
      await db.priceTier.upsert({
        where: { productId_minQty: { productId: product.id, minQty: 10 } },
        create: { productId: product.id, minQty: 10, unitPriceXof: Math.round(price * 0.95) },
        update: { unitPriceXof: Math.round(price * 0.95) },
      });
      await db.priceTier.upsert({
        where: { productId_minQty: { productId: product.id, minQty: 50 } },
        create: { productId: product.id, minQty: 50, unitPriceXof: Math.round(price * 0.9) },
        update: { unitPriceXof: Math.round(price * 0.9) },
      });
    }

    for (const [wIndex, warehouse] of warehouses.entries()) {
      const quantity = 40 + ((index * 17 + wIndex * 23) % 260);
      await db.stock.upsert({
        where: { productId_warehouseId: { productId: product.id, warehouseId: warehouse.id } },
        create: { productId: product.id, warehouseId: warehouse.id, quantity, minLevel: 20 },
        update: { quantity },
      });
    }
  }

  const org = await db.organisation.upsert({
    where: { id: "org-btp-seme" },
    create: {
      id: "org-btp-seme",
      name: "BTP Sèmè Construction",
      type: "PRO",
      taxId: "IFU-BJ-2024-8891",
      email: "contact@btpseme.bj",
      phone: "+22997000001",
      city: "Cotonou",
      creditLimitXof: 5_000_000,
    },
    update: {},
  });

  const founderSecret = env.founderTotpSecret || DEMO_TOTP_SECRET;
  const founder = await db.user.upsert({
    where: { email: env.founderEmail },
    create: {
      email: env.founderEmail,
      name: "B-Lyon — Fondateur ELECTRON",
      phone: "+22990000001",
      role: "FOUNDER",
      referralCode: "FOUNDER2026",
      totpSecret: encryptSecret(founderSecret),
      totpEnabled: true,
      city: "Cotonou",
    },
    update: { role: "FOUNDER", totpSecret: encryptSecret(founderSecret), totpEnabled: true },
  });

  const staff: Array<[string, string, "ADMIN" | "MANAGER" | "SALES" | "WAREHOUSE" | "DRIVER" | "ACCOUNTANT" | "SUPPORT"]> = [
    ["admin@electron.bj", "Awa Admin", "ADMIN"],
    ["manager@electron.bj", "Koffi Manager", "MANAGER"],
    ["vendeur@electron.bj", "Rita Vendeuse", "SALES"],
    ["magasinier@electron.bj", "Moussa Magasinier", "WAREHOUSE"],
    ["livreur@electron.bj", "Jean Livreur", "DRIVER"],
    ["comptable@electron.bj", "Chantal Comptable", "ACCOUNTANT"],
    ["support@electron.bj", "Boris Support", "SUPPORT"],
  ];
  for (const [email, name, role] of staff) {
    await db.user.upsert({
      where: { email },
      create: {
        email,
        name,
        role,
        phone: "+22990000002",
        referralCode: `STAFF-${role}`,
        totpSecret: encryptSecret(DEMO_TOTP_SECRET),
        totpEnabled: true,
      },
      update: { role, totpSecret: encryptSecret(DEMO_TOTP_SECRET), totpEnabled: true },
    });
  }

  const clientPro = await db.user.upsert({
    where: { email: "client.pro@btpseme.bj" },
    create: {
      email: "client.pro@btpseme.bj",
      name: "Sylvain Dossou — BTP Sèmè",
      phone: "+22997000001",
      role: "CLIENT_PRO",
      organisationId: org.id,
      referralCode: "SEME2026",
      totpSecret: encryptSecret(DEMO_TOTP_SECRET),
      totpEnabled: true,
      city: "Cotonou",
    },
    update: {},
  });

  await db.user.upsert({
    where: { email: "client@electron.bj" },
    create: {
      email: "client@electron.bj",
      name: "Aline Auto-constructrice",
      phone: "+22997000003",
      role: "CLIENT_PARTICULIER",
      referralCode: "ALINE2026",
      totpSecret: encryptSecret(DEMO_TOTP_SECRET),
      totpEnabled: true,
      city: "Abomey-Calavi",
    },
    update: {},
  });

  await db.user.upsert({
    where: { email: "fournisseur@cimbénin.bj" },
    create: {
      email: "fournisseur@cimbénin.bj",
      name: "CIMBÉNIN Fournisseur",
      role: "SUPPLIER",
      referralCode: "SUPPLIER-CIM",
      totpSecret: encryptSecret(DEMO_TOTP_SECRET),
      totpEnabled: true,
    },
    update: {},
  });

  const existingOrders = await db.order.count();
  if (existingOrders === 0) {
    const ciment = products[0];
    const fer = products[2];
    const carrelage = products[22];

    const quote = await db.quote.create({
      data: {
        number: "DEV-2026-DEMO01",
        token: "demo-devis-partageable",
        userId: clientPro.id,
        organisationId: org.id,
        customerName: clientPro.name,
        customerPhone: clientPro.phone,
        customerEmail: clientPro.email,
        city: "Cotonou",
        status: "SENT",
        subtotalXof: ciment.basePriceXof * 100 + fer.basePriceXof * 50,
        taxXof: Math.round((ciment.basePriceXof * 100 + fer.basePriceXof * 50) * 0.18),
        totalXof: Math.round((ciment.basePriceXof * 100 + fer.basePriceXof * 50) * 1.18),
        validUntil: new Date(Date.now() + 14 * 86_400_000),
        lines: {
          create: [
            {
              productId: ciment.id,
              description: ciment.name,
              unit: ciment.unit,
              quantity: 100,
              unitPriceXof: ciment.basePriceXof,
              taxRate: 0.18,
              totalXof: ciment.basePriceXof * 100,
            },
            {
              productId: fer.id,
              description: fer.name,
              unit: fer.unit,
              quantity: 50,
              unitPriceXof: fer.basePriceXof,
              taxRate: 0.18,
              totalXof: fer.basePriceXof * 50,
            },
          ],
        },
      },
    });

    const paidOrder = await db.order.create({
      data: {
        number: "CMD-2026-DEMO01",
        userId: clientPro.id,
        organisationId: org.id,
        warehouseId: warehouses[0].id,
        status: "DELIVERED",
        subtotalXof: ciment.basePriceXof * 200,
        taxXof: Math.round(ciment.basePriceXof * 200 * 0.18),
        deliveryXof: 0,
        totalXof: Math.round(ciment.basePriceXof * 200 * 1.18),
        paymentMethod: "MOBILE_MONEY",
        deliveryAddress: "Chantier Sèmè-Podji, lot 452",
        deliveryCity: "Sèmè-Podji",
        customerName: clientPro.name,
        customerPhone: clientPro.phone!,
        confirmedAt: new Date(Date.now() - 5 * 86_400_000),
        deliveredAt: new Date(Date.now() - 3 * 86_400_000),
        lines: {
          create: {
            productId: ciment.id,
            description: ciment.name,
            unit: ciment.unit,
            quantity: 200,
            unitPriceXof: ciment.basePriceXof,
            taxRate: 0.18,
            totalXof: ciment.basePriceXof * 200,
          },
        },
        delivery: {
          create: {
            status: "DELIVERED",
            deliveredAt: new Date(Date.now() - 3 * 86_400_000),
            recipientName: "Chef de chantier Sèmè",
            proofPhotoUrl: "/preuves/livraison-demo.jpg",
          },
        },
      },
    });

    await db.payment.create({
      data: {
        orderId: paidOrder.id,
        provider: "mock",
        providerRef: "MOCK-DEMO-001",
        method: "MOBILE_MONEY",
        amountXof: paidOrder.totalXof,
        status: "PAID",
        idempotencyKey: "seed-order-1",
        confirmedAt: new Date(Date.now() - 5 * 86_400_000),
      },
    });

    await db.invoice.create({
      data: {
        number: "FAC-2026-DEMO01",
        orderId: paidOrder.id,
        organisationId: org.id,
        status: "PAID",
        subtotalXof: paidOrder.subtotalXof,
        taxXof: paidOrder.taxXof,
        totalXof: paidOrder.totalXof,
        dueDate: new Date(Date.now() - 3 * 86_400_000),
        issuedAt: new Date(Date.now() - 5 * 86_400_000),
        paidAt: new Date(Date.now() - 5 * 86_400_000),
      },
    });

    await db.invoice.create({
      data: {
        number: "FAC-2026-DEMO02",
        organisationId: org.id,
        status: "ISSUED",
        subtotalXof: carrelage.basePriceXof * 120,
        taxXof: Math.round(carrelage.basePriceXof * 120 * 0.18),
        totalXof: Math.round(carrelage.basePriceXof * 120 * 1.18),
        dueDate: new Date(Date.now() - 45 * 86_400_000),
        issuedAt: new Date(Date.now() - 75 * 86_400_000),
      },
    });

    await db.journalEntry.createMany({
      data: [
        { account: "521", label: "Encaissement Mobile Money", debitXof: paidOrder.totalXof, creditXof: 0, reference: "FAC-2026-DEMO01", source: "PAYMENT" },
        { account: "411", label: "Règlement client", debitXof: 0, creditXof: paidOrder.totalXof, reference: "FAC-2026-DEMO01", source: "PAYMENT" },
        { account: "411", label: "Créance BTP Sèmè", debitXof: Math.round(carrelage.basePriceXof * 120 * 1.18), creditXof: 0, reference: "FAC-2026-DEMO02", source: "SALE" },
      ],
    });

    await db.order.create({
      data: {
        number: "CMD-2026-DEMO02",
        userId: clientPro.id,
        organisationId: org.id,
        warehouseId: warehouses[1].id,
        status: "PENDING",
        subtotalXof: carrelage.basePriceXof * 30,
        taxXof: Math.round(carrelage.basePriceXof * 30 * 0.18),
        deliveryXof: 5000,
        totalXof: Math.round(carrelage.basePriceXof * 30 * 1.18) + 5000,
        paymentMethod: "MOBILE_MONEY",
        deliveryAddress: "Rue 12.045, Fidjrossè",
        deliveryCity: "Cotonou",
        customerName: clientPro.name,
        customerPhone: clientPro.phone!,
        lines: {
          create: {
            productId: carrelage.id,
            description: carrelage.name,
            unit: carrelage.unit,
            quantity: 30,
            unitPriceXof: carrelage.basePriceXof,
            taxRate: 0.18,
            totalXof: carrelage.basePriceXof * 30,
          },
        },
        delivery: { create: { status: "PLANNED", scheduledAt: new Date(Date.now() - 86_400_000) } },
      },
    });

    await db.review.create({
      data: {
        productId: ciment.id,
        userId: clientPro.id,
        rating: 5,
        comment: "Ciment conforme, livré sur chantier dans les délais. Je recommande.",
        verified: true,
      },
    });

    await db.alert.createMany({
      data: [
        {
          type: "STOCK_BAS",
          severity: "WARNING",
          title: "Stock bas — Ciment CEM II",
          message: "Le dépôt Porto-Novo passe sous le seuil de réapprovisionnement.",
          entity: "Product",
          entityId: ciment.id,
        },
        {
          type: "IMPAYE",
          severity: "CRITICAL",
          title: "Facture impayée de plus de 30 jours",
          message: "FAC-2026-DEMO02 (BTP Sèmè Construction) reste impayée.",
        },
      ],
    });

    await db.quote.update({ where: { id: quote.id }, data: { shareCount: 3 } });
  }

  const memories = [
    {
      title: "Politique commerciale BTP",
      content:
        "Remise maximum 10 % au-delà de 50 unités pour les comptes Pro. Encours client plafonné à 5 000 000 FCFA. Livraison gratuite à partir de 500 000 FCFA de marchandises à Cotonou, Abomey-Calavi et Porto-Novo.",
      source: "Procédure interne v1.0",
      tags: ["commercial", "remise", "livraison"],
    },
    {
      title: "Fournisseurs de ciment",
      content:
        "CIMBÉNIN Distribution est le fournisseur principal de ciment CEM II et CEM I. Délai moyen 5 jours, paiement à 30 jours. Prévoir un stock tampon de 300 sacs avant la saison des pluies.",
      source: "Contrat fournisseur 2026",
      tags: ["achats", "ciment", "fournisseur"],
    },
    {
      title: "Procédure de livraison chantier",
      content:
        "Toute livraison exige une preuve photo et une signature du réceptionnaire. Les tournées Cotonou partent à 7 h, Porto-Novo à 6 h. En cas d'absence, replanifier sous 24 h.",
      source: "Manuel logistique",
      tags: ["logistique", "livraison", "preuve"],
    },
    {
      title: "Sécurité du domaine agents",
      content:
        "Les agents AIs 360 sont strictement réservés au fondateur. Toute action financière exige une approbation explicite et tracée. Le kill switch coupe tous les agents en moins de 5 secondes.",
      source: "Politique de sécurité",
      tags: ["sécurité", "agents", "approbation"],
    },
  ];
  for (const memory of memories) {
    const existing = await db.memory.findFirst({ where: { title: memory.title } });
    if (!existing) await saveMemory(memory);
  }

  const founderCode = totp(founderSecret);
  console.log("");
  console.log("✓ Base initialisée");
  console.log(`  Fondateur : ${founder.email}`);
  console.log(`  Code TOTP courant : ${founderCode} (change toutes les 30 s — npm run totp pour l'obtenir)`);
  console.log(`  Comptes de démonstration staff : code TOTP ${totp(DEMO_TOTP_SECRET)} (secret de test documenté)`);
  console.log(`  Devis partageable : /devis/demo-devis-partageable`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
