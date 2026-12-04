import type { AcademicMarks, InterStreamId, StageId, SubjectMark } from '../types/career.ts';

/** Inclusive bounds for subject-wise marks (0–100). */
export const SUBJECT_SCORE_MIN = 0;
export const SUBJECT_SCORE_MAX = 100;

/** Inclusive bounds for college/degree CGPA (0–10). */
export const CGPA_MIN = 0;
export const CGPA_MAX = 10;

/** Maximum number of core subjects allowed in College / Graduate stage. */
export const MAX_COLLEGE_CORE_SUBJECTS = 4;

/** Maximum number of subject entries accepted across any stage. */
export const MAX_SUBJECT_MARKS_COUNT = 8;

/** Fixed Class 10 (Telangana SSC / CBSE) core subjects before the editable Second language slot. */
export const CLASS10_FIXED_SUBJECTS: readonly string[] = [
  'Maths',
  'Physical Science',
  'Biological Science',
  'Social Studies',
  'English',
];

/** Default display label for the 6th Class 10 subject slot. */
export const CLASS10_SECOND_LANGUAGE_DEFAULT = 'Second language';

/** Intermediate (11–12) stream options for subject-wise marks. */
export interface InterStreamOption {
  id: InterStreamId;
  label: string;
  subjects: readonly string[];
}

/** Supported Intermediate streams and their standard subjects plus English. */
export const INTER_STREAMS: readonly InterStreamOption[] = [
  { id: 'mpc', label: 'MPC', subjects: ['Maths', 'Physics', 'Chemistry', 'English'] },
  { id: 'bipc', label: 'BiPC', subjects: ['Biology', 'Physics', 'Chemistry', 'English'] },
  { id: 'cec', label: 'CEC', subjects: ['Civics', 'Economics', 'Commerce', 'English'] },
  { id: 'mec', label: 'MEC', subjects: ['Maths', 'Economics', 'Commerce', 'English'] },
  { id: 'hec', label: 'HEC', subjects: ['History', 'Economics', 'Civics', 'English'] },
];

/** Lookup map from Intermediate stream ID to its subjects. */
export const INTER_STREAM_SUBJECTS: Record<InterStreamId, readonly string[]> = {
  mpc: INTER_STREAMS[0].subjects,
  bipc: INTER_STREAMS[1].subjects,
  cec: INTER_STREAMS[2].subjects,
  mec: INTER_STREAMS[3].subjects,
  hec: INTER_STREAMS[4].subjects,
};

/** Checks whether a stage displays the optional Subject-wise marks section. */
export function stageSupportsSubjectMarks(stage: StageId): boolean {
  return stage === 'class10' || stage === 'inter' || stage === 'college' || stage === 'graduate';
}

/** Validates a numeric subject score on the 0–100 scale, returning an error message if invalid. */
export function validateSubjectScoreInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < SUBJECT_SCORE_MIN || num > SUBJECT_SCORE_MAX) {
    return `Enter a score between ${SUBJECT_SCORE_MIN} and ${SUBJECT_SCORE_MAX}.`;
  }
  return null;
}

/** Validates a numeric CGPA string on the 0–10 scale, returning an error message if invalid. */
export function validateCgpaInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < CGPA_MIN || num > CGPA_MAX) {
    return `Enter a CGPA between ${CGPA_MIN} and ${CGPA_MAX}.`;
  }
  return null;
}

/** Rounds a valid mark or CGPA cleanly for display and storage (up to 2 decimal places). */
export function roundAcademicNumber(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Returns true when at least one subject mark or a CGPA value has been recorded. */
export function hasAnyAcademicMarks(marks?: AcademicMarks): boolean {
  if (!marks) return false;
  return marks.cgpa !== undefined || (Array.isArray(marks.subjects) && marks.subjects.length > 0);
}

/**
 * Formats optional academic marks into a compact single-line summary for the dashboard top card.
 * Example: "Maths 92 · Physical Science 88 · Biological Science 70 · Social Studies 80 · English 85 · Telugu 78"
 */
export function formatMarksCompact(marks?: AcademicMarks): string {
  if (!marks) return '';
  const parts: string[] = [];
  if (typeof marks.cgpa === 'number' && Number.isFinite(marks.cgpa)) {
    parts.push(`CGPA ${roundAcademicNumber(marks.cgpa)}/10`);
  }
  for (const entry of marks.subjects || []) {
    const name = entry.subject.trim();
    if (name && typeof entry.score === 'number' && Number.isFinite(entry.score)) {
      parts.push(`${name} ${roundAcademicNumber(entry.score)}`);
    }
  }
  return parts.join(' · ');
}

/** Finds an existing score in a SubjectMark array by case-insensitive subject name. */
export function findSubjectScore(subjects: readonly SubjectMark[], name: string): string {
  const target = name.trim().toLowerCase();
  const match = subjects.find((s) => s.subject.trim().toLowerCase() === target);
  return match !== undefined ? String(match.score) : '';
}
