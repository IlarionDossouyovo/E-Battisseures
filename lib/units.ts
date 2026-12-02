import type { Unit } from "@prisma/client";

const LABELS: Record<Unit, string> = {
  M2: "m²",
  M3: "m³",
  SAC: "sac",
  TONNE: "tonne",
  ML: "mètre linéaire",
  UNITE: "unité",
  LOT: "lot",
  KG: "kg",
};

export function unitLabel(unit: Unit | string): string {
  return LABELS[unit as Unit] ?? unit.toLowerCase();
}
