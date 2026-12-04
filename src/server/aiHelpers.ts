import { OPPORTUNITIES_BY_ID, RESOURCES_BY_ID } from '../data/catalog.ts';
import type { ScoutCoachResult, StrategistResult } from '../types/career.ts';
import {
  MODEL_FALLBACK_LIST,
  MODEL_MAX_ATTEMPTS,
  MODEL_RETRY_DELAY_MS,
  type SupportedModel,
} from './config.ts';

export { MODEL_FALLBACK_LIST, type SupportedModel };

const MAX_LOG_ERROR_LENGTH = 300;
const MAX_RETRY_LOG_PREVIEW = 120;
const MAX_CAREER_OPTIONS = 4;
const MAX_OPPORTUNITIES = 6;
const DEFAULT_READINESS_SCORE = 35;

/**
 * Redacts potential API keys or bearer tokens before writing any error text to logs.
 */
export function sanitizeErrorForLog(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .slice(0, MAX_LOG_ERROR_LENGTH);
}

/**
 * Safely parses a JSON object returned by Gemini, stripping optional markdown code fences
 * or stray wrapper text when present.
 */
export function safeParseModelJson<T>(rawText: string): T {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Empty response from Gemini');
  }
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(withoutFences) as T;
  } catch {
    const start = withoutFences.indexOf('{');
    const end = withoutFences.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(withoutFences.slice(start, end + 1)) as T;
    }
    throw new SyntaxError('Malformed JSON returned by model');
  }
}

/** Minimal logger surface used during model fallback execution. */
export interface FallbackLogger {
  log: (message: string) => void;
  warn: (message: string) => void;
}

/** Configuration options for generateWithModelFallback. */
export interface ModelFallbackOptions {
  label: string;
  models?: readonly string[];
  retryDelayMs?: number;
  callModel: (model: string) => Promise<string>;
  sleep?: (ms: number) => Promise<void>;
  logger?: FallbackLogger;
}

const DEFAULT_FALLBACK_LOGGER: FallbackLogger = {
  log: (message: string) => {
    process.stdout.write(`${message}\n`);
  },
  warn: (message: string) => {
    process.stderr.write(`${message}\n`);
  },
};

/**
 * Executes a structured Gemini call with automatic single retry (~1.5s) on transient
 * quota/availability failures (429, 503, RESOURCE_EXHAUSTED, UNAVAILABLE) and sequential
 * fallback across the model list.
 */
export async function generateWithModelFallback<T>(
  options: ModelFallbackOptions
): Promise<{ data: T; model: string }> {
  const {
    label,
    models = MODEL_FALLBACK_LIST,
    retryDelayMs = MODEL_RETRY_DELAY_MS,
    callModel,
    sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
    logger = DEFAULT_FALLBACK_LOGGER,
  } = options;

  let lastError: unknown;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const hasNextModel = i < models.length - 1;

    for (let attempt = 0; attempt < MODEL_MAX_ATTEMPTS; attempt++) {
      try {
        const rawText = await callModel(model);
        const parsed = safeParseModelJson<T>(rawText);
        logger.log(`[Summit AI] ${label} answered by model: ${model}`);
        return { data: parsed, model };
      } catch (err: unknown) {
        lastError = err;
        const msg = sanitizeErrorForLog(err);

        const isNotFound =
          msg.includes('404') || msg.includes('NOT_FOUND') || msg.includes('is not found');
        if (isNotFound && hasNextModel) {
          logger.warn(`[Summit AI] ${label}: model ${model} unavailable (404), trying next model.`);
          break;
        }

        const isFallbackRetryable =
          err instanceof SyntaxError ||
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('overloaded') ||
          msg.includes('500') ||
          msg.includes('502') ||
          msg.includes('504') ||
          msg.includes('INTERNAL') ||
          msg.includes('timed out') ||
          msg.includes('TIMEOUT') ||
          msg.includes('fetch failed') ||
          msg.includes('Empty response');

        if (!isFallbackRetryable) {
          throw err;
        }

        if (attempt === 0) {
          logger.warn(
            `[Summit AI] ${label}: ${model} failed (${msg.slice(0, MAX_RETRY_LOG_PREVIEW)}), retrying once after ${retryDelayMs}ms...`
          );
          await sleep(retryDelayMs);
        } else if (hasNextModel) {
          logger.warn(
            `[Summit AI] ${label}: ${model} failed after retry, falling back to ${models[i + 1]}.`
          );
        }
      }
    }
  }

  throw lastError;
}

/**
 * Validates and clamps Strategist output so only verified resource IDs from the fixed
 * catalog survive and numeric scores remain in valid bounds.
 */
export function sanitizeStrategistOutput(parsed: StrategistResult): StrategistResult {
  return {
    ...parsed,
    careers: (parsed.careers || []).slice(0, MAX_CAREER_OPTIONS).map((c) => ({
      ...c,
      fit: Math.max(0, Math.min(100, Math.round(Number(c.fit) || 0))),
    })),
    skills: (parsed.skills || []).map((s) => ({
      ...s,
      current: Math.max(0, Math.min(5, Math.round(Number(s.current) || 0))),
      target: Math.max(1, Math.min(5, Math.round(Number(s.target) || 3))),
      resource_ids: Array.from(
        new Set((s.resource_ids || []).filter((id) => Boolean(RESOURCES_BY_ID[id])))
      ),
    })),
  };
}

/**
 * Validates Scout + Coach + Planner output so only unique, verified opportunity IDs
 * from the fixed catalog survive and readiness scores stay within 0-100.
 */
export function sanitizeScoutCoachOutput(parsed: ScoutCoachResult): ScoutCoachResult {
  const seen = new Set<string>();
  const validOpportunities = (parsed.opportunities || []).filter((o) => {
    if (!o || typeof o.id !== 'string' || !OPPORTUNITIES_BY_ID[o.id] || seen.has(o.id)) {
      return false;
    }
    seen.add(o.id);
    return true;
  });

  return {
    ...parsed,
    opportunities: validOpportunities.slice(0, MAX_OPPORTUNITIES),
    readiness: {
      score: Math.max(
        0,
        Math.min(100, Math.round(Number(parsed.readiness?.score) || DEFAULT_READINESS_SCORE))
      ),
      strengths: Array.isArray(parsed.readiness?.strengths) ? parsed.readiness.strengths : [],
      gaps: Array.isArray(parsed.readiness?.gaps) ? parsed.readiness.gaps : [],
    },
  };
}

/**
 * Maps internal AI errors to safe, plain-language HTTP status codes and messages.
 */
export function formatFriendlyError(err: unknown): { status: number; message: string } {
  const raw = sanitizeErrorForLog(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 500,
      message:
        'The AI service key is not set up yet. Please check Settings > Secrets and try again.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'The AI service key could not be verified. Please check Settings > Secrets and try again.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Summit is busy right now due to high demand. Please wait a few seconds and click Try again.',
    };
  }
  if (raw.includes('timed out') || raw.includes('TIMEOUT') || raw.includes('504')) {
    return {
      status: 504,
      message:
        'Summit took too long to hear back from the AI service. Please click Try again in a moment.',
    };
  }
  return {
    status: 502,
    message:
      'Summit had trouble reaching the AI service right now. Please click Try again in a moment.',
  };
}
