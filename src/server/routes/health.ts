import type { Request, Response } from 'express';

/** Handles GET /api/health readiness checks. */
export function handleHealth(_req: Request, res: Response): void {
  res.json({ ok: true });
}
