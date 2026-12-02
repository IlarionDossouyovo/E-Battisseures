import { db } from "./db";

const CACHE_MS = 1000;
let cache: { value: boolean; at: number } | null = null;

export const AGENTS_ENABLED_KEY = "agents_enabled";

/** Kill switch global. Lecture courte (1 s) pour couper tous les agents en moins de 5 s. */
export async function agentsEnabled(): Promise<boolean> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.value;
  const setting = await db.setting.findUnique({ where: { key: AGENTS_ENABLED_KEY } });
  const value = setting ? setting.value !== false : true;
  cache = { value, at: Date.now() };
  return value;
}

export async function setAgentsEnabled(enabled: boolean, actorId: string) {
  const value = enabled ? true : false;
  await db.setting.upsert({
    where: { key: AGENTS_ENABLED_KEY },
    create: { key: AGENTS_ENABLED_KEY, value },
    update: { value },
  });
  cache = { value, at: Date.now() };
  await db.alert.create({
    data: {
      type: "KILL_SWITCH",
      severity: enabled ? "INFO" : "CRITICAL",
      title: enabled ? "Agents réactivés" : "Arrêt d'urgence déclenché",
      message: enabled
        ? `Le fondateur a réactivé les agents (${actorId}).`
        : `Kill switch activé : tous les agents sont bloqués (${actorId}).`,
      entity: "Setting",
      entityId: AGENTS_ENABLED_KEY,
    },
  });
}

export function invalidateSettingsCache() {
  cache = null;
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const setting = await db.setting.findUnique({ where: { key } });
  return setting ? (setting.value as T) : fallback;
}
