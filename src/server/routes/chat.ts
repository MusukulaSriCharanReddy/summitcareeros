import type { Request, Response } from 'express';
import { toApiError } from '../errors.ts';
import { generateStructuredJson } from '../gemini.ts';
import { logger } from '../logger.ts';
import { buildChatPrompt } from '../prompts.ts';
import { CHAT_SCHEMA } from '../schemas.ts';
import { validateChatRequest } from '../validation.ts';

interface ChatResponsePayload {
  reply: string;
  follow_ups: string[];
}

/** Handles POST /api/career/chat (Tab 8 contextual chat & mock interview). */
export async function handleChat(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateChatRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { profile, strategist, scoutCoach, history, message, mode } = validation.value;
    const prompt = buildChatPrompt({
      profile,
      strategist,
      scoutCoach,
      history,
      message,
      mode,
    });

    const label = mode === 'mock_interview' ? 'mock_interview' : 'chat';
    const parsed = await generateStructuredJson<ChatResponsePayload>(label, prompt, CHAT_SCHEMA);

    res.json(parsed);
  } catch (err) {
    logger.error('Chat API error:', err);
    const apiErr = toApiError(err);
    res.status(apiErr.statusCode).json({ error: apiErr.message });
  }
}
