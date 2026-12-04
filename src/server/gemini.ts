import { GoogleGenAI, type Schema } from '@google/genai';
import { generateWithModelFallback } from './aiHelpers.ts';
import { GEMINI_TIMEOUT_MS, GEMINI_USER_AGENT, getGeminiApiKey } from './config.ts';
import { logger } from './logger.ts';
import { SYSTEM_RULES } from './prompts.ts';

/**
 * Rejects a promise if it does not settle within timeoutMs, always clearing its timer.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(`Gemini request timed out after ${timeoutMs}ms (${label})`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

/** Creates a server-only Gemini SDK client using GEMINI_API_KEY from process.env. */
export function getAIClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': GEMINI_USER_AGENT,
      },
    },
  });
}

/** Runs a structured-JSON Gemini call with timeout, retry, and sequential model fallback. */
export async function generateStructuredJson<T>(
  label: string,
  contents: string,
  responseSchema: Schema,
  timeoutMs = GEMINI_TIMEOUT_MS
): Promise<T> {
  const ai = getAIClient();
  const { data } = await generateWithModelFallback<T>({
    label,
    logger,
    callModel: async (model) => {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: SYSTEM_RULES,
            responseMimeType: 'application/json',
            responseSchema,
          },
        }),
        timeoutMs,
        `${label}:${model}`
      );
      return response.text ?? '';
    },
  });
  return data;
}

/**
 * Runs a Google Search grounded Gemini call (no responseSchema, which grounding does not
 * support) and returns the parsed JSON plus the raw groundingMetadata of the answer used.
 */
export async function generateGroundedJson<T>(
  label: string,
  contents: string,
  timeoutMs = GEMINI_TIMEOUT_MS
): Promise<{ data: T; groundingMetadata: unknown }> {
  const ai = getAIClient();
  const metadataByModel = new Map<string, unknown>();
  const { data, model } = await generateWithModelFallback<T>({
    label,
    logger,
    callModel: async (modelName) => {
      const response = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: SYSTEM_RULES,
            tools: [{ googleSearch: {} }],
          },
        }),
        timeoutMs,
        `${label}:${modelName}`
      );
      metadataByModel.set(modelName, response.candidates?.[0]?.groundingMetadata);
      return response.text ?? '';
    },
  });
  return { data, groundingMetadata: metadataByModel.get(model) };
}
