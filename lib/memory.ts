import { Prisma, type MemoryScope } from "@prisma/client";
import { db } from "./db";
import { embed, toVectorLiteral } from "./embeddings";

export type MemoryInput = {
  scope?: MemoryScope;
  kind?: string;
  title: string;
  content: string;
  source?: string;
  tags?: string[];
};

export async function saveMemory(input: MemoryInput) {
  const id = crypto.randomUUID();
  const vector = toVectorLiteral(embed(`${input.title}\n${input.content}`));
  await db.$executeRaw`
    INSERT INTO "Memory" ("id", "scope", "kind", "title", "content", "source", "tags", "embedding", "createdAt")
    VALUES (${id}, ${input.scope ?? "COMPANY"}::"MemoryScope", ${input.kind ?? "DOCUMENT"}, ${input.title},
            ${input.content}, ${input.source ?? null}, ${input.tags ?? []}, ${vector}::vector, NOW())
  `;
  return id;
}

export type MemoryHit = {
  id: string;
  title: string;
  content: string;
  source: string | null;
  similarity: number;
};

export async function searchMemory(query: string, limit = 5, scope?: MemoryScope): Promise<MemoryHit[]> {
  const vector = toVectorLiteral(embed(query));
  const scopeFilter = scope ? Prisma.sql`AND "scope" = ${scope}::"MemoryScope"` : Prisma.empty;
  const rows = await db.$queryRaw<Array<{ id: string; title: string; content: string; source: string | null; similarity: number }>>(
    Prisma.sql`
      SELECT "id", "title", "content", "source", 1 - ("embedding" <=> ${vector}::vector) AS "similarity"
      FROM "Memory"
      WHERE "embedding" IS NOT NULL ${scopeFilter}
      ORDER BY "embedding" <=> ${vector}::vector
      LIMIT ${limit}
    `,
  );
  return rows.filter((r) => r.similarity > 0.05).map((r) => ({ ...r, similarity: Number(r.similarity) }));
}
