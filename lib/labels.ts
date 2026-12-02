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
  TRANSFER: "Virement",
  CASH_ON_DELIVERY: "À la livraison",
  INSTALLMENTS: "Paiement échelonné",
};

const PROJECT_STATUS: Record<string, string> = {
  DRAFT: "Brouillon",
  PLANNED: "Planifié",
  IN_PROGRESS: "En cours",
  ON_HOLD: "Suspendu",
  COMPLETED: "Terminé",
  CANCELLED: "Annulé",
};

const RUN_STATUS: Record<string, string> = {
  RUNNING: "En cours",
  COMPLETED: "Terminé",
  BLOCKED: "Bloqué",
  FAILED: "Échec",
  AWAITING_APPROVAL: "Approbation requise",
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
export const paymentStatusLabel = (value: string) => label(PAYMENT_STATUS, value);
