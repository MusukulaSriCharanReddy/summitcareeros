import type { Request, Response } from 'express';
import type { LiveSearchResult } from '../../types/career.ts';
import { GROUNDED_TIMEOUT_MS } from '../config.ts';
import { toApiError } from '../errors.ts';
import { generateGroundedJson, generateStructuredJson } from '../gemini.ts';
import { extractGroundingSources, sanitizeLiveOutput } from '../insightsHelpers.ts';
import { buildLiveFallbackPrompt, buildLiveSearchPrompt } from '../insightsPrompts.ts';
import { logger } from '../logger.ts';
import { LIVE_FALLBACK_SCHEMA } from '../schemas.ts';
import { validateLiveRequest } from '../validation.ts';

type LiveMode = LiveSearchResult['mode'];

/** Builds the response body from raw model output. */
function buildResult(
  mode: LiveMode,
  raw: Parameters<typeof sanitizeLiveOutput>[0],
  grounded: boolean,
  metadata: unknown
): LiveSearchResult {
  const clean = sanitizeLiveOutput(raw);
  return {
    mode,
    summary: clean.summary,
    opportunities: mode === 'opportunities' ? clean.opportunities : [],
    skills: mode === 'skills' ? clean.skills : [],
    sources: grounded ? extractGroundingSources(metadata) : [],
    searchedAt: new Date().toISOString(),
    grounded,
  };
}

/**
 * Handles POST /api/career/live. Tries Google Search grounding first; if search is
 * unavailable (quota or model support), falls back to clearly labelled
 * general-knowledge suggestions with no sources.
 */
export async function handleLive(req: Request, res: Response): Promise<void> {
  const validation = validateLiveRequest(req.body);
  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }
  const { profile, career, mode } = validation.value;
  try {
    const { data, groundingMetadata } = await generateGroundedJson<Record<string, unknown>>(
      `live-${mode}`,
      buildLiveSearchPrompt(profile, career, mode),
      GROUNDED_TIMEOUT_MS
    );
    res.json(buildResult(mode, data, true, groundingMetadata));
    return;
  } catch (err) {
    logger.warn(
      `Live search grounding unavailable, using fallback: ${err instanceof Error ? err.message : String(err)}`
    );
  }
  try {
    const data = await generateStructuredJson<Record<string, unknown>>(
      `live-fallback-${mode}`,
      buildLiveFallbackPrompt(profile, career, mode),
      LIVE_FALLBACK_SCHEMA
    );
    res.json(buildResult(mode, data, false, undefined));
  } catch (err) {
    logger.error('Live search API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
