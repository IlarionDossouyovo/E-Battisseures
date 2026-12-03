const ORDER_STATUS: Record<string, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  PREPARING: "Préparation",
  SHIPPED: "En livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
  REFUNDED: "Remboursée",
};

const PAYMENT_METHOD: Record<string, string> = {
  MOBILE_MONEY: "Mobile Money",
  CARD: "Carte bancaire",
  BANK_TRANSFER: "Virement",
  CASH_ON_DELIVERY: "À la livraison",
  INSTALLMENT: "Paiement échelonné",
};

const PROJECT_STATUS: Record<string, string> = {
  DRAFT: "Brouillon",
  PLANNED: "Planifié",
  IN_PROGRESS: "En cours",
  ON_HOLD: "Suspendu",
  COMPLETED: "Terminé",
  CANCELLED: "Annulé",
};

const DELIVERY_STATUS: Record<string, string> = {
  PLANNED: "Planifiée",
  LOADING: "Chargement",
  IN_TRANSIT: "En route",
  DELIVERED: "Livrée",
  FAILED: "Échec",
};

const RUN_STATUS: Record<string, string> = {
  RUNNING: "En cours",
  COMPLETED: "Terminé",
  BLOCKED: "Bloqué",
  FAILED: "Échec",
  AWAITING_APPROVAL: "Approbation requise",
};

const INVOICE_STATUS: Record<string, string> = {
  DRAFT: "Brouillon",
  ISSUED: "Émise",
  PARTIALLY_PAID: "Partiellement payée",
  PAID: "Payée",
  VOID: "Annulée",
};

const ROLE: Record<string, string> = {
  FOUNDER: "Fondateur",
  ADMIN: "Administrateur",
  MANAGER: "Manager",
  SALES: "Vendeur",
  WAREHOUSE: "Magasinier",
  DRIVER: "Livreur",
  ACCOUNTANT: "Comptable",
  SUPPORT: "Support",
  SUPPLIER: "Fournisseur",
  CLIENT_PRO: "Client Pro",
  CLIENT_PARTICULIER: "Client particulier",
};

const PAYMENT_STATUS: Record<string, string> = {
  PENDING: "En attente",
  AUTHORIZED: "Autorisé",
  PAID: "Payé",
  FAILED: "Échoué",
  REFUNDED: "Remboursé",
  CANCELLED: "Annulé",
};

function label(map: Record<string, string>, value: string): string {
  return map[value] ?? value.replaceAll("_", " ").toLowerCase();
}

export const orderStatusLabel = (value: string) => label(ORDER_STATUS, value);
export const paymentMethodLabel = (value: string) => label(PAYMENT_METHOD, value);
export const projectStatusLabel = (value: string) => label(PROJECT_STATUS, value);
export const runStatusLabel = (value: string) => label(RUN_STATUS, value);
export const deliveryStatusLabel = (value: string) => label(DELIVERY_STATUS, value);
export const paymentStatusLabel = (value: string) => label(PAYMENT_STATUS, value);
export const invoiceStatusLabel = (value: string) => label(INVOICE_STATUS, value);
export const roleLabel = (value: string) => label(ROLE, value);
