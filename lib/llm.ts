import { env } from "./env";

export type LlmResult = { text: string; tokensIn: number; tokensOut: number; provider: string; costXof: number };

const XOF_PER_TOKEN = 0.02;

export function llmAvailable(): boolean {
  if (env.aiProvider === "google" && env.googleAiKey) return true;
  if (env.aiProvider === "openai" && env.openaiKey) return true;
  return false;
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

/**
 * Couche IA multi-fournisseurs. En l'absence de clé, le moteur déterministe local
 * (mode mock) répond à partir des données réelles : aucune fonctionnalité n'est simulée.
 */
export async function llmComplete(input: {
  system: string;
  prompt: string;
  fallback: string;
  json?: boolean;
  maxTokens?: number;
}): Promise<LlmResult> {
  const tokensIn = estimateTokens(input.system) + estimateTokens(input.prompt);

  if (!llmAvailable()) {
    return {
      text: input.fallback,
      tokensIn,
      tokensOut: estimateTokens(input.fallback),
      provider: "mock",
      costXof: 0,
    };
  }

  try {
    if (env.aiProvider === "google") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.googleAiModel)}:generateContent?key=${env.googleAiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: input.system }] },
            contents: [{ role: "user", parts: [{ text: input.prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: input.maxTokens ?? 1200,
              ...(input.json ? { responseMimeType: "application/json" } : {}),
            },
          }),
        },
      );
      if (!res.ok) throw new Error(`Google AI ${res.status}`);
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? input.fallback;
      const tin = data.usageMetadata?.promptTokenCount ?? tokensIn;
      const tout = data.usageMetadata?.candidatesTokenCount ?? estimateTokens(text);
      return { text, tokensIn: tin, tokensOut: tout, provider: "google", costXof: Math.ceil((tin + tout) * XOF_PER_TOKEN) };
    }

    const res = await fetch(`${env.openaiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.openaiKey}` },
      body: JSON.stringify({
        model: env.openaiModel,
        temperature: 0.2,
        max_tokens: input.maxTokens ?? 1200,
        ...(input.json ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.prompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const text = data.choices?.[0]?.message?.content ?? input.fallback;
    const tin = data.usage?.prompt_tokens ?? tokensIn;
    const tout = data.usage?.completion_tokens ?? estimateTokens(text);
    return { text, tokensIn: tin, tokensOut: tout, provider: "openai", costXof: Math.ceil((tin + tout) * XOF_PER_TOKEN) };
  } catch (error) {
    console.warn(`[llm] ${env.aiProvider} indisponible : ${error instanceof Error ? error.message : "erreur inconnue"}`);
    return {
      text: input.fallback,
      tokensIn,
      tokensOut: estimateTokens(input.fallback),
      provider: `${env.aiProvider}-fallback`,
      costXof: 0,
    };
  }
}
