import {
  CGPA_MAX,
  CGPA_MIN,
  INTER_STREAMS,
  MAX_COLLEGE_CORE_SUBJECTS,
  MAX_SUBJECT_MARKS_COUNT,
  SUBJECT_SCORE_MAX,
  SUBJECT_SCORE_MIN,
  roundAcademicNumber,
} from '../../lib/marks.ts';
import type { AcademicMarks, InterStreamId, StageId, SubjectMark } from '../../types/career.ts';
import { isRecord, readBoundedString, type ValidationResult } from './primitives.ts';

const VALID_INTER_STREAMS = new Set<string>(INTER_STREAMS.map((s) => s.id));
const MAX_SUBJECT_NAME_LENGTH = 60;

/**
 * Validates optional stage-adaptive academic marks (subject scores 0–100 and CGPA 0–10).
 * Returns undefined when no marks were provided so prompts fall back to overall percentage.
 */
export function validateAcademicMarksPayload(
  raw: unknown,
  stage: StageId
): ValidationResult<AcademicMarks | undefined> {
  if (raw === undefined || raw === null) {
    return { ok: true, value: undefined };
  }
  if (!isRecord(raw)) {
    return { ok: false, error: 'Subject-wise marks must be an object.' };
  }

  let stream: InterStreamId | undefined;
  if (raw.stream !== undefined && raw.stream !== null && raw.stream !== '') {
    if (typeof raw.stream !== 'string' || !VALID_INTER_STREAMS.has(raw.stream)) {
      return { ok: false, error: 'Please select a valid Intermediate stream.' };
    }
    stream = raw.stream as InterStreamId;
  }

  let cgpa: number | undefined;
  if (raw.cgpa !== undefined && raw.cgpa !== null && raw.cgpa !== '') {
    if (typeof raw.cgpa !== 'number' || !Number.isFinite(raw.cgpa)) {
      return { ok: false, error: 'CGPA must be a valid number.' };
    }
    if (raw.cgpa < CGPA_MIN || raw.cgpa > CGPA_MAX) {
      return { ok: false, error: `CGPA must be between ${CGPA_MIN} and ${CGPA_MAX}.` };
    }
    cgpa = roundAcademicNumber(raw.cgpa);
  }

  const subjects: SubjectMark[] = [];
  if (raw.subjects !== undefined && raw.subjects !== null) {
    if (!Array.isArray(raw.subjects)) {
      return { ok: false, error: 'Subject marks must be a list.' };
    }
    const maxSubjects =
      stage === 'college' || stage === 'graduate'
        ? MAX_COLLEGE_CORE_SUBJECTS
        : MAX_SUBJECT_MARKS_COUNT;
    if (raw.subjects.length > maxSubjects) {
      return {
        ok: false,
        error: `Too many subject marks provided (maximum ${maxSubjects}).`,
      };
    }

    const seen = new Set<string>();
    for (const item of raw.subjects) {
      if (!isRecord(item)) {
        return { ok: false, error: 'Each subject mark entry must be an object.' };
      }
      const subjectRes = readBoundedString(item.subject, 'Subject name', MAX_SUBJECT_NAME_LENGTH, true);
      if (!subjectRes.ok) {
        return subjectRes;
      }
      if (typeof item.score !== 'number' || !Number.isFinite(item.score)) {
        return { ok: false, error: `Mark for ${subjectRes.value} must be a valid number.` };
      }
      if (item.score < SUBJECT_SCORE_MIN || item.score > SUBJECT_SCORE_MAX) {
        return {
          ok: false,
          error: `Mark for ${subjectRes.value} must be between ${SUBJECT_SCORE_MIN} and ${SUBJECT_SCORE_MAX}.`,
        };
      }
      const key = subjectRes.value.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        subjects.push({
          subject: subjectRes.value,
          score: roundAcademicNumber(item.score),
        });
      }
    }
  }

  if (cgpa === undefined && subjects.length === 0) {
    return { ok: true, value: undefined };
  }

  const normalized: AcademicMarks = { subjects };
  if (stream !== undefined) normalized.stream = stream;
  if (cgpa !== undefined) normalized.cgpa = cgpa;

  return { ok: true, value: normalized };
}
