/** Default HTTP port when process.env.PORT is unset. */
export const DEFAULT_SERVER_PORT = 3000;

/** Network interface bound by the Express server. */
export const SERVER_HOST = '0.0.0.0';

/** Resolved port for the server process. */
export const SERVER_PORT = Number(process.env.PORT) || DEFAULT_SERVER_PORT;

/** Strict maximum JSON request payload accepted by /api routes. */
export const JSON_BODY_LIMIT = '256kb';

/** Fixed-window duration (ms) for per-IP rate limiting. */
export const RATE_LIMIT_WINDOW_MS = 60_000;

/** Maximum requests allowed per IP within a single rate-limit window. */
export const RATE_LIMIT_MAX_REQUESTS = 45;

/** Ordered Gemini model fallback chain prioritized for free-tier reliability. */
export const MODEL_FALLBACK_LIST = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
] as const;

/** Union of supported Gemini model identifiers. */
export type SupportedModel = (typeof MODEL_FALLBACK_LIST)[number];

/** Delay (ms) before retrying a transient model error once. */
export const MODEL_RETRY_DELAY_MS = 1500;

/** Total attempts per model before falling back to the next model. */
export const MODEL_MAX_ATTEMPTS = 2;

/** Maximum time (ms) to wait for a single Gemini API request before timing out. */
export const GEMINI_TIMEOUT_MS = 30_000;

/** Maximum time (ms) for a Google Search grounded Gemini request. */
export const GROUNDED_TIMEOUT_MS = 45_000;

/** Maximum grounding source links returned to the client. */
export const MAX_GROUNDED_SOURCES = 8;

/** Maximum pasted opportunity characters embedded into the match prompt. */
export const OPPORTUNITY_PROMPT_MAX_CHARS = 5000;

/** Maximum recent conversation turns sent in chat prompts. */
export const CHAT_HISTORY_PROMPT_LIMIT = 10;

/** Minimum stage-matched opportunities required before widening to full catalog. */
export const MIN_STAGE_OPPORTUNITIES = 4;

/** Custom HTTP User-Agent header sent with Gemini SDK requests. */
export const GEMINI_USER_AGENT = 'aistudio-build';

/** Production Content-Security-Policy allowing only self plus Google Fonts (no unsafe-eval). */
export const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

/** Strict-Transport-Security header sent in production. */
export const HSTS_HEADER_VALUE = 'max-age=31536000; includeSubDomains';

/** X-Frame-Options header sent in production to block clickjacking. */
export const X_FRAME_OPTIONS_VALUE = 'DENY';

/** Cross-Origin-Opener-Policy header sent in production to isolate browsing context. */
export const COOP_HEADER_VALUE = 'same-origin';

/** Base prefix for all server JSON endpoints. */
export const API_PREFIX = '/api';

/** Base prefix for rate-limited career AI endpoints. */
export const CAREER_API_PREFIX = '/api/career';

/** Named route paths exposed by the Summit API server. */
export const API_ROUTES = {
  health: '/api/health',
  strategist: '/api/career/strategist',
  scoutCoach: '/api/career/scout-coach',
  match: '/api/career/match',
  chat: '/api/career/chat',
  insights: '/api/career/insights',
  live: '/api/career/live',
  parent: '/api/career/parent',
} as const;

/** Reads GEMINI_API_KEY from server environment variables without logging it. */
export function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY;
}
