import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  API_PREFIX,
  API_ROUTES,
  CAREER_API_PREFIX,
  COOP_HEADER_VALUE,
  HSTS_HEADER_VALUE,
  JSON_BODY_LIMIT,
  PRODUCTION_CSP,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  X_FRAME_OPTIONS_VALUE,
} from './config.ts';
import { logger } from './logger.ts';
import { createRateLimiter } from './rateLimit.ts';
import { handleChat } from './routes/chat.ts';
import { handleHealth } from './routes/health.ts';
import { handleInsights } from './routes/insights.ts';
import { handleLive } from './routes/live.ts';
import { handleParent } from './routes/parent.ts';
import { handleMatch } from './routes/match.ts';
import { handleScoutCoach } from './routes/scoutCoach.ts';
import { handleStrategist } from './routes/strategist.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');

/** Optional configuration passed to createApp(). */
export interface CreateAppOptions {
  /** Mounts Vite dev middleware or static dist assets when true (default: true). */
  mountFrontend?: boolean;
  /** Enables strict production headers such as CSP, HSTS, COOP, and X-Frame-Options. */
  isProduction?: boolean;
  /** Overrides per-IP rate-limit ceiling per window (defaults to RATE_LIMIT_MAX_REQUESTS). */
  rateLimitMaxRequests?: number;
}

/**
 * Configures and returns the Express application with security headers, JSON size limits,
 * per-IP rate limiting, all /api routes, JSON fallback error handlers, and Vite/static SPA serving.
 */
export async function createApp(options: CreateAppOptions = {}): Promise<Express> {
  const {
    mountFrontend = true,
    isProduction = process.env.NODE_ENV === 'production',
    rateLimitMaxRequests = RATE_LIMIT_MAX_REQUESTS,
  } = options;
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers on every response; strict CSP/HSTS/frame-deny in production only
  // so the AI Studio development preview iframe keeps working seamlessly.
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    if (isProduction) {
      res.setHeader('Content-Security-Policy', PRODUCTION_CSP);
      res.setHeader('Strict-Transport-Security', HSTS_HEADER_VALUE);
      res.setHeader('X-Frame-Options', X_FRAME_OPTIONS_VALUE);
      res.setHeader('Cross-Origin-Opener-Policy', COOP_HEADER_VALUE);
    }
    next();
  });

  // Strict JSON payload size limit for API endpoints
  app.use(API_PREFIX, express.json({ limit: JSON_BODY_LIMIT }));

  // Per-IP rate limiter on /api/career routes
  const apiRateLimiter = createRateLimiter({
    windowMs: RATE_LIMIT_WINDOW_MS,
    maxRequests: rateLimitMaxRequests,
  });

  app.get(API_ROUTES.health, handleHealth);

  app.use(CAREER_API_PREFIX, (req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const decision = apiRateLimiter.check(clientIp);
    res.setHeader('X-RateLimit-Remaining', String(decision.remaining));
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSeconds));
      res.status(429).json({
        error: 'Too many requests in a short time. Please wait a few seconds and try again.',
      });
      return;
    }
    next();
  });

  app.post(API_ROUTES.strategist, handleStrategist);
  app.post(API_ROUTES.scoutCoach, handleScoutCoach);
  app.post(API_ROUTES.match, handleMatch);
  app.post(API_ROUTES.chat, handleChat);
  app.post(API_ROUTES.insights, handleInsights);
  app.post(API_ROUTES.live, handleLive);
  app.post(API_ROUTES.parent, handleParent);

  // Ensure unmatched /api routes and API parsing errors always return JSON, never index.html
  app.use(API_PREFIX, (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(API_PREFIX, (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    logger.error('API middleware error:', err);
    const isTooLarge =
      typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large';
    res.status(isTooLarge ? 413 : 400).json({
      error: isTooLarge
        ? 'Request payload is too large. Please shorten your input and try again.'
        : 'Invalid API request. Please try again.',
    });
  });

  if (mountFrontend) {
    if (process.env.NODE_ENV !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.resolve(PROJECT_ROOT, 'dist');
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  return app;
}
