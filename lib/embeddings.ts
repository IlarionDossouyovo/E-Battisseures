/**
 * Embedding local déterministe (sac de mots haché, 384 dimensions, L2-normalisé).
 * Permet la recherche sémantique pgvector sans dépendance externe.
 * Remplaçable par un modèle d'embedding fournisseur via AI_PROVIDER.
 */
export const EMBEDDING_DIMENSIONS = 384;

const STOPWORDS = new Set([
  "le", "la", "les", "de", "des", "du", "un", "une", "et", "ou", "à", "au", "aux", "en", "dans",
  "pour", "par", "sur", "avec", "sans", "est", "sont", "ce", "cette", "ces", "il", "elle", "nous",
  "vous", "je", "tu", "the", "a", "an", "of", "to", "and", "or", "in", "on", "for", "with",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function hashToken(token: string): number {
  let h = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function embed(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSIONS).fill(0);
  const tokens = tokenize(text);
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  for (const [token, count] of counts) {
    const h = hashToken(token);
    const idx = h % EMBEDDING_DIMENSIONS;
    const sign = (h >>> 31) === 1 ? -1 : 1;
    vector[idx] += sign * (1 + Math.log(count));
  }
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0)) || 1;
  return vector.map((v) => Number((v / norm).toFixed(6)));
}

export function toVectorLiteral(vector: number[]): string {
  return `[${vector.join(",")}]`;
}
