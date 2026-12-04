import type { Request, Response } from 'express';
import type { StrategistResult } from '../../types/career.ts';
import { sanitizeStrategistOutput } from '../aiHelpers.ts';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { logger } from '../logger.ts';
import { buildStrategistPrompt } from '../prompts.ts';
import { STRATEGIST_SCHEMA } from '../schemas.ts';
import { validateStrategistRequest } from '../validation.ts';

/** Handles POST /api/career/strategist (Profile Analyst + Career Strategist). */
export async function handleStrategist(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateStrategistRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const prompt = buildStrategistPrompt(validation.value.profile);
    const parsed = await generateStructuredJson<StrategistResult>(
      'strategist',
      prompt,
      STRATEGIST_SCHEMA
    );

    res.json(sanitizeStrategistOutput(parsed));
  } catch (err) {
    logger.error('Strategist API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
