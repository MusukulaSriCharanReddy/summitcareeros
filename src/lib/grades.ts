/** Supported CGPA / grade-point to percentage conversion rules (all approximate). */
export type GradeFormulaId = 'jntuh' | 'cbse' | 'aicte';

/** One conversion rule shown in the grade converter. */
export interface GradeFormula {
  id: GradeFormulaId;
  label: string;
  toPercent: (gradePoint: number) => number;
}

/** Common Indian conversion rules. The student's own university rule always wins. */
export const GRADE_FORMULAS: readonly GradeFormula[] = [
  { id: 'jntuh', label: 'JNTUH (Telangana): (grade − 0.5) × 10', toPercent: (g) => (g - 0.5) * 10 },
  { id: 'cbse', label: 'CBSE / many universities: grade × 9.5', toPercent: (g) => g * 9.5 },
  { id: 'aicte', label: 'AICTE: (grade − 0.75) × 10', toPercent: (g) => (g - 0.75) * 10 },
];

/** Typical 10-point letter grades used by Indian universities. */
export const LETTER_GRADE_POINTS: Readonly<Record<string, number>> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  P: 4,
  F: 0,
};

/** Parses "8.4" (0–10) or a letter grade such as "A+" into grade points; null when invalid. */
export function parseGradeInput(raw: string): number | null {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return null;
  if (Object.prototype.hasOwnProperty.call(LETTER_GRADE_POINTS, trimmed)) {
    return LETTER_GRADE_POINTS[trimmed];
  }
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value >= 0 && value <= 10 ? value : null;
}

/** Converts grade points to an approximate percentage (0–100, one decimal). */
export function gradeToPercent(gradePoint: number, formulaId: GradeFormulaId): number {
  const formula = GRADE_FORMULAS.find((f) => f.id === formulaId) ?? GRADE_FORMULAS[0];
  const pct = formula.toPercent(gradePoint);
  return Math.round(Math.min(100, Math.max(0, pct)) * 10) / 10;
}
