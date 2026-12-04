import type { Request, Response } from 'express';
import type { OpportunityMatchResult } from '../../types/career.ts';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { logger } from '../logger.ts';
import { buildMatchPrompt } from '../prompts.ts';
import { MATCH_SCHEMA } from '../schemas.ts';
import { validateMatchRequest } from '../validation.ts';

/** Handles POST /api/career/match (Tab 7 opportunity matcher). */
export async function handleMatch(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateMatchRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { profile, strategist, opportunityText } = validation.value;
    const prompt = buildMatchPrompt(profile, strategist, opportunityText);
    const parsed = await generateStructuredJson<OpportunityMatchResult>(
      'match',
      prompt,
      MATCH_SCHEMA
    );

    res.json({
      ...parsed,
      match_score: Math.max(0, Math.min(100, Math.round(Number(parsed.match_score) || 0))),
    });
  } catch (err) {
    logger.error('Match API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
