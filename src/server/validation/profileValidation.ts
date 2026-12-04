import { HOURS_OPTIONS, STAGES } from '../../data/catalog.ts';
import type {
  RiasecAnswer,
  RiasecKey,
  StageId,
  StrategistResult,
  UserProfile,
} from '../../types/career.ts';
import { validateAcademicMarksPayload } from './marksValidation.ts';
import {
  isRecord,
  readBoundedString,
  readStringArray,
  type ValidationResult,
} from './primitives.ts';

const VALID_STAGES = new Set<string>(STAGES.map((s) => s.id));
const VALID_RIASEC_KEYS: readonly RiasecKey[] = [
  'realistic',
  'investigative',
  'artistic',
  'social',
  'enterprising',
  'conventional',
];
const VALID_RIASEC_ANSWERS = new Set<string>(['No', 'Somewhat', 'Love it']);
const VALID_HOURS = new Set<string>(HOURS_OPTIONS);

/** Validates and normalizes an incoming student profile payload with strict field bounds. */
export function validateProfilePayload(raw: unknown): ValidationResult<UserProfile> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Profile details are required.' };
  }

  const nameRes = readBoundedString(raw.name, 'Name', 100, true);
  if (!nameRes.ok) return nameRes;

  if (typeof raw.stage !== 'string' || !VALID_STAGES.has(raw.stage)) {
    return { ok: false, error: 'Please select a valid education or career stage.' };
  }

  const detailsRes = readBoundedString(raw.details, 'Education details', 300);
  if (!detailsRes.ok) return detailsRes;

  const locationRes = readBoundedString(raw.location, 'City / State', 150);
  if (!locationRes.ok) return locationRes;

  const interestsRes = readStringArray(raw.interests, 'Interests', 20, 80);
  if (!interestsRes.ok) return interestsRes;

  const strengthsRes = readStringArray(raw.strengths, 'Strengths', 20, 80);
  if (!strengthsRes.ok) return strengthsRes;

  const hobbiesRes = readBoundedString(raw.subjectsHobbies, 'Subjects / hobbies', 400);
  if (!hobbiesRes.ok) return hobbiesRes;

  const skillsRes = readBoundedString(raw.existingSkills, 'Existing skills', 400);
  if (!skillsRes.ok) return skillsRes;

  const goalRes = readBoundedString(raw.dreamGoal, 'Dream / goal', 400);
  if (!goalRes.ok) return goalRes;

  const hours =
    typeof raw.hoursPerWeek === 'string' && VALID_HOURS.has(raw.hoursPerWeek)
      ? raw.hoursPerWeek
      : '10';

  const riasecObj: Record<RiasecKey, RiasecAnswer> = {
    realistic: 'Somewhat',
    investigative: 'Somewhat',
    artistic: 'Somewhat',
    social: 'Somewhat',
    enterprising: 'Somewhat',
    conventional: 'Somewhat',
  };

  if (isRecord(raw.riasec)) {
    for (const key of VALID_RIASEC_KEYS) {
      const val = raw.riasec[key];
      if (typeof val === 'string' && VALID_RIASEC_ANSWERS.has(val)) {
        riasecObj[key] = val as RiasecAnswer;
      }
    }
  }

  const stage = raw.stage as StageId;
  const marksRes = validateAcademicMarksPayload(raw.marks, stage);
  if (!marksRes.ok) return marksRes;

  const validatedProfile: UserProfile = {
    name: nameRes.value,
    stage,
    details: detailsRes.value,
    location: locationRes.value,
    interests: interestsRes.value,
    strengths: strengthsRes.value,
    subjectsHobbies: hobbiesRes.value,
    existingSkills: skillsRes.value,
    dreamGoal: goalRes.value,
    hoursPerWeek: hours,
    riasec: riasecObj,
  };
  if (marksRes.value) {
    validatedProfile.marks = marksRes.value;
  }

  return {
    ok: true,
    value: validatedProfile,
  };
}

/** Validates the strategist summary object passed to downstream agent endpoints. */
export function validateStrategistSummaryObject(raw: unknown): ValidationResult<StrategistResult> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Career strategist plan is required.' };
  }
  const chosenRes = readBoundedString(raw.chosen_career, 'Chosen career', 160, true);
  if (!chosenRes.ok) return chosenRes;

  const nextStepRes = readBoundedString(raw.next_step_advice, 'Next step advice', 1500);
  if (!nextStepRes.ok) return nextStepRes;

  if (raw.skills !== undefined && !Array.isArray(raw.skills)) {
    return { ok: false, error: 'Skills list in plan is invalid.' };
  }

  return { ok: true, value: raw as unknown as StrategistResult };
}
