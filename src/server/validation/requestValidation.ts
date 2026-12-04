import type { ParentLanguage, ScoutCoachResult, StrategistResult, UserProfile } from '../../types/career.ts';
import { isRecord, readBoundedString, type ValidationResult } from './primitives.ts';
import { validateProfilePayload, validateStrategistSummaryObject } from './profileValidation.ts';

const MAX_OPPORTUNITY_TEXT_CHARS = 8000;
const MAX_CHAT_MESSAGE_CHARS = 2000;
const MAX_CHAT_HISTORY_ITEMS = 60;
const MAX_CHAT_HISTORY_ENTRY_CHARS = 4000;

/** Sanitized conversation turn stored in chat history payloads. */
export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

/** Validates POST /api/career/strategist request body. */
export function validateStrategistRequest(
  body: unknown
): ValidationResult<{ profile: UserProfile }> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }
  const profileRes = validateProfilePayload(body.profile);
  if (!profileRes.ok) return profileRes;
  return { ok: true, value: { profile: profileRes.value } };
}

/** Validates POST /api/career/scout-coach request body. */
export function validateScoutCoachRequest(
  body: unknown
): ValidationResult<{ profile: UserProfile; strategist: StrategistResult }> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }
  const profileRes = validateProfilePayload(body.profile);
  if (!profileRes.ok) return profileRes;

  const stratRes = validateStrategistSummaryObject(body.strategist);
  if (!stratRes.ok) return stratRes;

  return {
    ok: true,
    value: { profile: profileRes.value, strategist: stratRes.value },
  };
}

/** Validates POST /api/career/match request body. */
export function validateMatchRequest(body: unknown): ValidationResult<{
  profile: UserProfile;
  strategist: StrategistResult;
  opportunityText: string;
}> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }
  const oppRes = readBoundedString(
    body.opportunityText,
    'Opportunity description',
    MAX_OPPORTUNITY_TEXT_CHARS,
    true
  );
  if (!oppRes.ok) {
    return {
      ok: false,
      error:
        oppRes.error === 'Opportunity description is required.' ||
        oppRes.error === 'Opportunity description cannot be empty.'
          ? 'Please paste an internship, job, or hackathon description first.'
          : oppRes.error,
    };
  }

  const profileRes = validateProfilePayload(body.profile);
  if (!profileRes.ok) return profileRes;

  const stratRes = validateStrategistSummaryObject(body.strategist);
  if (!stratRes.ok) return stratRes;

  return {
    ok: true,
    value: {
      profile: profileRes.value,
      strategist: stratRes.value,
      opportunityText: oppRes.value,
    },
  };
}

/** Validates POST /api/career/chat request body. */
export function validateChatRequest(body: unknown): ValidationResult<{
  profile: UserProfile;
  strategist: StrategistResult;
  scoutCoach: ScoutCoachResult;
  history: ChatHistoryEntry[];
  message: string;
  mode: 'chat' | 'mock_interview';
}> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }

  const msgRes = readBoundedString(body.message, 'Message', MAX_CHAT_MESSAGE_CHARS, true);
  if (!msgRes.ok) {
    return {
      ok: false,
      error:
        msgRes.error === 'Message is required.' || msgRes.error === 'Message cannot be empty.'
          ? 'Please type a message to ask your Career Agent.'
          : msgRes.error,
    };
  }

  const profileRes = validateProfilePayload(body.profile);
  if (!profileRes.ok) return profileRes;

  const stratRes = validateStrategistSummaryObject(body.strategist);
  if (!stratRes.ok) return stratRes;

  if (!isRecord(body.scoutCoach)) {
    return { ok: false, error: 'Career coach plan data is required.' };
  }

  const mode = body.mode === 'mock_interview' ? 'mock_interview' : 'chat';

  const history: ChatHistoryEntry[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return { ok: false, error: 'Chat history must be a list.' };
    }
    if (body.history.length > MAX_CHAT_HISTORY_ITEMS) {
      return { ok: false, error: 'Chat history exceeds the allowed size.' };
    }
    for (const entry of body.history) {
      if (!isRecord(entry)) continue;
      if (entry.role !== 'user' && entry.role !== 'assistant') continue;
      if (typeof entry.content !== 'string') continue;
      history.push({
        role: entry.role,
        content: entry.content.slice(0, MAX_CHAT_HISTORY_ENTRY_CHARS),
      });
    }
  }

  return {
    ok: true,
    value: {
      profile: profileRes.value,
      strategist: stratRes.value,
      scoutCoach: body.scoutCoach as unknown as ScoutCoachResult,
      history,
      message: msgRes.value,
      mode,
    },
  };
}

/** Validates POST /api/career/live request body. */
export function validateLiveRequest(body: unknown): ValidationResult<{
  profile: UserProfile;
  career: string;
  mode: 'opportunities' | 'skills';
}> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }
  const profileRes = validateProfilePayload(body.profile);
  if (!profileRes.ok) return profileRes;
  const careerRes = readBoundedString(body.career, 'Career', 160, true);
  if (!careerRes.ok) return careerRes;
  const mode = body.mode;
  if (mode !== 'opportunities' && mode !== 'skills') {
    return { ok: false, error: 'Search mode must be "opportunities" or "skills".' };
  }
  return { ok: true, value: { profile: profileRes.value, career: careerRes.value, mode } };
}

/** Validates POST /api/career/parent request body (profile, plan summary and language). */
export function validateParentRequest(body: unknown): ValidationResult<{
  profile: UserProfile;
  strategist: StrategistResult;
  language: ParentLanguage;
}> {
  const base = validateScoutCoachRequest(body);
  if (!base.ok) return base;
  const language = (body as Record<string, unknown>).language;
  if (language !== 'en' && language !== 'te' && language !== 'hi') {
    return { ok: false, error: 'Language must be English, Telugu or Hindi.' };
  }
  return { ok: true, value: { ...base.value, language } };
}
