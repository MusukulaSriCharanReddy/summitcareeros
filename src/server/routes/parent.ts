import type { Request, Response } from 'express';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { sanitizeParentOutput } from '../insightsHelpers.ts';
import { buildParentPrompt } from '../insightsPrompts.ts';
import { logger } from '../logger.ts';
import { PARENT_SCHEMA } from '../schemas.ts';
import { validateParentRequest } from '../validation.ts';

/** Handles POST /api/career/parent: the plan explained simply for parents in English, Telugu or Hindi. */
export async function handleParent(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateParentRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }
    const { profile, strategist, language } = validation.value;
    const parsed = await generateStructuredJson<Record<string, unknown>>(
      `parent-${language}`,
      buildParentPrompt(profile, strategist, language),
      PARENT_SCHEMA
    );
    res.json(sanitizeParentOutput(parsed, language));
  } catch (err) {
    logger.error('Parent view API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
