import type { Request, Response } from 'express';
import { OPPORTUNITIES_CATALOG } from '../../data/catalog.ts';
import type { ScoutCoachResult } from '../../types/career.ts';
import { sanitizeScoutCoachOutput } from '../aiHelpers.ts';
import { MIN_STAGE_OPPORTUNITIES } from '../config.ts';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { logger } from '../logger.ts';
import { buildScoutCoachPrompt } from '../prompts.ts';
import { buildScoutCoachSchema } from '../schemas.ts';
import { validateScoutCoachRequest } from '../validation.ts';

/** Handles POST /api/career/scout-coach (Opportunity Scout + Identity Coach + Weekly Planner). */
export async function handleScoutCoach(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateScoutCoachRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { profile, strategist } = validation.value;
    const stageEligible = OPPORTUNITIES_CATALOG.filter((o) => o.stages.includes(profile.stage));
    const eligibleCatalog =
      stageEligible.length >= MIN_STAGE_OPPORTUNITIES ? stageEligible : OPPORTUNITIES_CATALOG;
    const eligibleIds = eligibleCatalog.map((o) => o.id);

    const prompt = buildScoutCoachPrompt(profile, strategist, eligibleCatalog);
    const parsed = await generateStructuredJson<ScoutCoachResult>(
      'scout-coach',
      prompt,
      buildScoutCoachSchema(eligibleIds)
    );

    res.json(sanitizeScoutCoachOutput(parsed));
  } catch (err) {
    logger.error('Scout-Coach API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
