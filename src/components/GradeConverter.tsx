import { ArrowRight } from 'lucide-react';
import { useId, useState } from 'react';
import { GRADE_FORMULAS, gradeToPercent, parseGradeInput, type GradeFormulaId } from '../lib/grades.ts';

/** Props for the inline grade-point / letter-grade converter. */
export interface GradeConverterProps {
  /** Subject rows the result can be copied into (label shown in the picker). */
  targets: string[];
  onUse: (targetIndex: number, percent: number) => void;
}

/** Converts a grade point (out of 10) or a letter grade into an approximate percentage. */
export function GradeConverter({ targets, onUse }: GradeConverterProps) {
  const baseId = useId();
  const [raw, setRaw] = useState('');
  const [formula, setFormula] = useState<GradeFormulaId>('jntuh');
  const [target, setTarget] = useState(0);
  const grade = parseGradeInput(raw);
  const percent = grade === null ? null : gradeToPercent(grade, formula);
  const invalid = raw.trim().length > 0 && grade === null;

  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-4 space-y-3">
      <p className="text-xs font-medium text-slate-700">
        Have grade points or letter grades instead of marks? Convert them here.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div className="space-y-1">
          <label htmlFor={`${baseId}-grade`} className="block text-xs text-slate-600">
            Grade (0–10 or O, A+, A, B+, B, C, P, F)
          </label>
          <input
            id={`${baseId}-grade`}
            type="text"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="e.g., 8.5 or A+"
            aria-invalid={invalid}
            aria-describedby={invalid ? `${baseId}-error` : undefined}
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor={`${baseId}-formula`} className="block text-xs text-slate-600">
            Your university&apos;s rule
          </label>
          <select
            id={`${baseId}-formula`}
            value={formula}
            onChange={(e) => setFormula(e.target.value as GradeFormulaId)}
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          >
            {GRADE_FORMULAS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite" className="flex flex-wrap items-center gap-3 text-sm">
        {invalid && (
          <p id={`${baseId}-error`} role="alert" className="text-rose-700">
            Enter a number from 0 to 10, or a letter grade like A+.
          </p>
        )}
        {percent !== null && (
          <>
            <span className="text-slate-700">
              ≈ <span className="font-mono tabular-nums font-semibold text-slate-900">{percent}</span> out of 100
            </span>
            {targets.length > 0 && (
              <>
                <label htmlFor={`${baseId}-target`} className="sr-only">
                  Subject to fill
                </label>
                <select
                  id={`${baseId}-target`}
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg"
                >
                  {targets.map((t, i) => (
                    <option key={`${t}-${i}`} value={i}>
                      {t}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onUse(Math.min(target, targets.length - 1), percent)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer"
                >
                  <span>Use this mark</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </>
        )}
      </div>
      <p className="text-xs text-slate-500">Approximate. If your university uses a different rule, enter the percentage it gives you.</p>
    </div>
  );
}
