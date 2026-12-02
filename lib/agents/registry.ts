import type { AgentAutonomy } from "@prisma/client";

export type AgentDefinition = {
  key: string;
  name: string;
  mission: string;
  maxAutonomy: AgentAutonomy;
  tools: string[];
  monthlyBudgetXof: number;
  keywords: string[];
};

/**
 * Les 11 agents du système AIs 360 (section 5.2 du cahier des charges).
 * `tools` est une liste blanche stricte : un agent ne peut appeler aucun autre outil.
 */
export const AGENT_DEFINITIONS: AgentDefinition[] = [
  {
    key: "orchestrateur",
    name: "Orchestrateur",
    mission: "Répartit les tâches, synthèse quotidienne, priorités du jour",
    maxAutonomy: "N2",
    tools: ["sales_summary", "stock_alerts", "unpaid_invoices", "late_deliveries", "cash_position", "memory_search", "top_products"],
    monthlyBudgetXof: 40000,
    keywords: ["synthèse", "resume", "brief", "priorité", "aujourd", "situation", "tableau de bord"],
  },
  {
    key: "ventes_crm",
    name: "Ventes et CRM",
    mission: "Scoring de prospects, relances, devis automatiques",
    maxAutonomy: "N2",
    tools: ["sales_summary", "top_products", "customer_lookup", "send_quote_followup", "catalog_search"],
    monthlyBudgetXof: 30000,
    keywords: ["vente", "client", "devis", "relance", "prospect", "crm"],
  },
  {
    key: "achats_stock",
    name: "Achats et Stock",
    mission: "Réapprovisionnement, comparaison fournisseurs, alertes de rupture",
    maxAutonomy: "N2",
    tools: ["stock_alerts", "catalog_search", "supplier_compare", "create_purchase_order"],
    monthlyBudgetXof: 30000,
    keywords: ["stock", "rupture", "réappro", "fournisseur", "commande", "achat", "sacs", "ciment"],
  },
  {
    key: "finance_compta",
    name: "Finance et Compta",
    mission: "Trésorerie, impayés, rapprochement, prévisions",
    maxAutonomy: "N1",
    tools: ["cash_position", "unpaid_invoices", "sales_summary"],
    monthlyBudgetXof: 30000,
    keywords: ["trésorerie", "impayé", "facture", "compta", "solde", "finance", "encaissement"],
  },
  {
    key: "logistique",
    name: "Logistique",
    mission: "Tournées, retards, suivi des imports",
    maxAutonomy: "N2",
    tools: ["late_deliveries", "schedule_delivery_route", "stock_alerts"],
    monthlyBudgetXof: 25000,
    keywords: ["livraison", "tournée", "retard", "logistique", "transport", "dépôt"],
  },
  {
    key: "prix_veille",
    name: "Prix et Veille",
    mission: "Veille concurrents et taux de change, suggestions de prix",
    maxAutonomy: "N1",
    tools: ["price_watch", "supplier_compare", "catalog_search"],
    monthlyBudgetXof: 20000,
    keywords: ["prix", "marge", "concurrent", "veille", "tarif", "change"],
  },
  {
    key: "marketing_contenu",
    name: "Marketing et Contenu",
    mission: "Campagnes, SEO, scripts vidéo, posts",
    maxAutonomy: "N2",
    tools: ["top_products", "publish_marketing_post", "catalog_search", "memory_search"],
    monthlyBudgetXof: 25000,
    keywords: ["marketing", "post", "tiktok", "youtube", "seo", "contenu", "campagne", "publication"],
  },
  {
    key: "rh_operations",
    name: "RH et Opérations",
    mission: "Plannings, préparation de paie, recrutement",
    maxAutonomy: "N1",
    tools: ["staffing_overview", "late_deliveries"],
    monthlyBudgetXof: 15000,
    keywords: ["rh", "planning", "paie", "recrutement", "équipe", "personnel"],
  },
  {
    key: "juridique_conformite",
    name: "Juridique et Conformité",
    mission: "Brouillons de CGV et contrats, veille réglementaire (information, pas conseil juridique)",
    maxAutonomy: "N1",
    tools: ["memory_search", "legal_draft"],
    monthlyBudgetXof: 15000,
    keywords: ["juridique", "cgv", "contrat", "conformité", "rgpd", "réglementation"],
  },
  {
    key: "estimateur_vision",
    name: "Estimateur Vision BTP",
    mission: "Photos et plans vers métré, liste de matériaux, devis",
    maxAutonomy: "N2",
    tools: ["catalog_search", "document_analysis_summary", "memory_search"],
    monthlyBudgetXof: 35000,
    keywords: ["photo", "plan", "métré", "estimation", "chantier", "surface", "matériaux"],
  },
  {
    key: "sentinelle_securite",
    name: "Sentinelle Sécurité",
    mission: "Détection d'anomalies, tentatives d'accès, injections de prompt",
    maxAutonomy: "N3",
    tools: ["security_overview", "block_ip"],
    monthlyBudgetXof: 20000,
    keywords: ["sécurité", "anomalie", "intrusion", "injection", "attaque", "accès", "audit"],
  },
];

export function findAgentDefinition(key: string): AgentDefinition | undefined {
  return AGENT_DEFINITIONS.find((a) => a.key === key);
}

export function routeToAgent(input: string): AgentDefinition {
  const normalized = input.toLowerCase();
  let best: { agent: AgentDefinition; score: number } | null = null;
  for (const agent of AGENT_DEFINITIONS) {
    if (agent.key === "orchestrateur") continue;
    const score = agent.keywords.reduce((s, k) => (normalized.includes(k) ? s + 1 : s), 0);
    if (score > 0 && (!best || score > best.score)) best = { agent, score };
  }
  return best?.agent ?? AGENT_DEFINITIONS[0];
}

/** Un agent ne peut exécuter que les outils de sa liste blanche. */
export function assertToolAllowed(agent: AgentDefinition, tool: string) {
  if (!agent.tools.includes(tool)) {
    throw new Error(`Outil "${tool}" non autorisé pour l'agent ${agent.name}`);
  }
}
