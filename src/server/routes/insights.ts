import type { Request, Response } from 'express';
import type { InsightsResult } from '../../types/career.ts';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { sanitizeInsightsOutput } from '../insightsHelpers.ts';
import { buildInsightsPrompt } from '../insightsPrompts.ts';
import { logger } from '../logger.ts';
import { INSIGHTS_SCHEMA } from '../schemas.ts';
import { validateScoutCoachRequest } from '../validation.ts';

/** Handles POST /api/career/insights (Career Analyst: top-2 comparison, growth path, mistakes). */
export async function handleInsights(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateScoutCoachRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }
    const { profile, strategist } = validation.value;
    const parsed = await generateStructuredJson<Partial<InsightsResult>>(
      'insights',
      buildInsightsPrompt(profile, strategist),
      INSIGHTS_SCHEMA
    );
    res.json(sanitizeInsightsOutput(parsed));
  } catch (err) {
    logger.error('Insights API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
