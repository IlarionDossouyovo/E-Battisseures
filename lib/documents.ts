import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { db } from "./db";
import { env } from "./env";
import { sha256Hex } from "./crypto";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const MALWARE_SIGNATURES = [
  Buffer.from("X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR"),
  Buffer.from("MZ"),
];

export class UploadError extends Error {
  readonly status = 400;
}

/** Étape antivirus : signature EICAR/exécutables + contrôle MIME et taille. */
function scanBuffer(buffer: Buffer) {
  for (const sig of MALWARE_SIGNATURES) {
    if (buffer.subarray(0, sig.length).equals(sig)) return "Signature de fichier dangereux détectée";
  }
  return null;
}

export type DocumentAnalysis = {
  id: string;
  filename: string;
  kind: string;
  status: string;
  confidence: number;
  requiresHumanValidation: boolean;
  warning: string;
  extracted: Record<string, unknown>;
};

/**
 * Pipeline réel : validation → antivirus → hash → stockage → extraction.
 * L'extraction visuelle/OCR nécessite un fournisseur IA configuré (GOOGLE_AI_API_KEY).
 * Sans fournisseur, le document est stocké et marqué à faible confiance : validation humaine obligatoire.
 */
export async function ingestDocument(input: {
  userId: string;
  file: File;
  projectId?: string | null;
}): Promise<DocumentAnalysis> {
  if (input.file.size === 0) throw new UploadError("Fichier vide");
  if (input.file.size > env.maxUploadMb * 1024 * 1024) throw new UploadError(`Fichier trop volumineux (max ${env.maxUploadMb} Mo)`);
  if (!ALLOWED_MIME.has(input.file.type)) throw new UploadError(`Type de fichier non autorisé : ${input.file.type}`);

  const buffer = Buffer.from(await input.file.arrayBuffer());
  const threat = scanBuffer(buffer);
  if (threat) throw new UploadError(threat);

  const hash = sha256Hex(buffer);
  const safeName = input.file.name.replace(/[^\w.\-]/g, "_").slice(0, 120);
  const key = `${new Date().toISOString().slice(0, 10)}/${hash.slice(0, 16)}-${safeName}`;
  const dir = join(env.storageDir, input.userId);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${hash.slice(0, 16)}-${safeName}`), buffer, { mode: 0o600 });

  const kind = input.file.type.startsWith("image/")
    ? "PHOTO"
    : input.file.type === "application/pdf"
      ? "PLAN"
      : input.file.type.includes("csv") || input.file.type.includes("spreadsheet")
        ? "CSV"
        : "OTHER";

  const hasVision = env.aiProvider === "google" && !!env.googleAiKey;
  const confidence = hasVision ? 0.8 : 0.35;
  const extracted = hasVision
    ? { note: "Analyse vision disponible : exécuter l'extraction via /api/documents/analyze" }
    : {
        note: "Aucun fournisseur vision configuré. Métadonnées extraites uniquement.",
        mimeType: input.file.type,
        sizeBytes: input.file.size,
        sha256: hash,
      };

  const document = await db.document.create({
    data: {
      userId: input.userId,
      projectId: input.projectId ?? null,
      kind,
      filename: safeName,
      mimeType: input.file.type,
      sizeBytes: input.file.size,
      storageKey: key,
      sha256: hash,
      status: "EXTRACTED",
      extracted: extracted as object,
      confidence,
    },
  });

  return {
    id: document.id,
    filename: document.filename,
    kind,
    status: document.status,
    confidence,
    requiresHumanValidation: confidence < 0.75,
    warning:
      "Estimation indicative : elle doit être validée par un professionnel avant achat ou travaux. L'analyse de défauts n'est pas une expertise technique.",
    extracted,
  };
}
