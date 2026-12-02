// Montants XOF entiers. Aucun flottant ne doit intervenir dans un total facturé.
export const CURRENCIES = { XOF: "FCFA", EUR: "EUR", USD: "USD" } as const;
export type CurrencyCode = keyof typeof CURRENCIES;

export function formatXof(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString("fr-FR")} FCFA`;
}

export function formatMoney(amount: number, currency: CurrencyCode = "XOF"): string {
  if (currency === "XOF") return formatXof(amount);
  return `${amount.toLocaleString("fr-FR")} ${CURRENCIES[currency]}`;
}

export function taxAmount(unitPriceXof: number, quantity: number, taxRate: number): number {
  return Math.round(unitPriceXof * quantity * taxRate);
}

export function lineTotal(unitPriceXof: number, quantity: number): number {
  return Math.round(unitPriceXof * quantity);
}

export type PricedLine = {
  unitPriceXof: number;
  quantity: number;
  taxRate: number;
};

export function computeTotals(lines: PricedLine[]) {
  const subtotalXof = lines.reduce((sum, l) => sum + lineTotal(l.unitPriceXof, l.quantity), 0);
  const taxXof = lines.reduce((sum, l) => sum + taxAmount(l.unitPriceXof, l.quantity, l.taxRate), 0);
  return { subtotalXof, taxXof, totalXof: subtotalXof + taxXof };
}

export function deliveryFeeXof(city: string, subtotalXof: number): number {
  if (subtotalXof >= 500_000) return 0;
  const c = city.trim().toLowerCase();
  if (["cotonou", "abomey-calavi", "porto-novo"].includes(c)) return 5_000;
  return 15_000;
}
