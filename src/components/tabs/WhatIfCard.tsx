import { AlertCircle, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CLIENT_API_ROUTES } from '../../lib/constants.ts';
import { postJson } from '../../lib/http.ts';
import { hasAnyAcademicMarks } from '../../lib/marks.ts';
import type { AcademicMarks, InsightsResult, StrategistResult, UserProfile } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Returns the current top-2 fit scores (from the comparison when present, else the plan). */
export function currentTopTwo(
  strategist: StrategistResult,
  insights?: InsightsResult
): { title: string; fit: number }[] {
  const source = insights?.comparison?.length ? insights.comparison : strategist.careers;
  return source.slice(0, 2).map((c) => ({ title: c.title, fit: c.fit }));
}

/** True when the edited marks differ from the original ones. */
export function marksChanged(original: AcademicMarks, edited: AcademicMarks): boolean {
  if (original.cgpa !== edited.cgpa) return true;
  return original.subjects.some((s, i) => s.score !== edited.subjects[i]?.score);
}

/** "What if my marks change?": move marks and re-run the top-2 comparison. */
export function WhatIfCard({
  profile,
  strategist,
  insights,
}: {
  profile: UserProfile;
  strategist: StrategistResult;
  insights?: InsightsResult;
}) {
  const original = profile.marks;
  const [edited, setEdited] = useState<AcademicMarks | undefined>(original);
  const [result, setResult] = useState<InsightsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const before = useMemo(() => currentTopTwo(strategist, insights), [strategist, insights]);

  if (!original || !edited || !hasAnyAcademicMarks(original)) {
    return (
      <Card className="space-y-2">
        <SectionHeader
          title="What if my marks change?"
          description="Add subject marks in a new profile to see how better or lower marks would change your top careers."
        />
      </Card>
    );
  }

  const changed = marksChanged(original, edited);

  const setScore = (idx: number, score: number) => {
    setEdited({ ...edited, subjects: edited.subjects.map((s, i) => (i === idx ? { ...s, score } : s)) });
  };

  const run = async () => {
    if (inFlight.current || !changed) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<InsightsResult>(
        CLIENT_API_ROUTES.insights,
        { profile: { ...profile, marks: edited }, strategist },
        'The what-if check could not finish right now. Please try again.'
      );
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  };

  const reset = () => {
    setEdited(original);
    setResult(null);
    setError(null);
  };

  const after = result ? result.comparison.slice(0, 2) : [];

  return (
    <Card className="space-y-5">
      <SectionHeader
        title="What if my marks change?"
        description="Move a mark up or down, then see how your top two careers would change. It is an AI estimate, not a promise."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {edited.subjects.map((s, idx) => {
          const id = `whatif-${idx}`;
          const was = original.subjects[idx]?.score;
          return (
            <div key={`${s.subject}-${idx}`} className="space-y-1">
              <label htmlFor={id} className="flex justify-between text-sm text-slate-700">
                <span>{s.subject}</span>
                <span className="font-mono tabular-nums">
                  {was !== s.score && <span className="text-slate-500 line-through mr-2">{was}</span>}
                  <span className="text-slate-900 font-semibold">{s.score}</span>
                </span>
              </label>
              <input
                id={id}
                type="range"
                min={0}
                max={100}
                step={1}
                value={s.score}
                onChange={(e) => setScore(idx, Number(e.target.value))}
                aria-valuetext={`${s.score} out of 100`}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>
          );
        })}
        {typeof edited.cgpa === 'number' && (
          <div className="space-y-1">
            <label htmlFor="whatif-cgpa" className="flex justify-between text-sm text-slate-700">
              <span>CGPA</span>
              <span className="font-mono tabular-nums text-slate-900 font-semibold">{edited.cgpa.toFixed(1)}</span>
            </label>
            <input
              id="whatif-cgpa"
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={edited.cgpa}
              onChange={(e) => setEdited({ ...edited, cgpa: Number(e.target.value) })}
              aria-valuetext={`CGPA ${edited.cgpa.toFixed(1)} out of 10`}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void run()}
          disabled={loading || !changed}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{loading ? 'Checking…' : 'See what changes'}</span>
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={!changed && !result}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}
        {result && (
          <div className="space-y-3">
            <table className="w-full text-sm">
              <caption className="sr-only">Fit now and with the changed marks</caption>
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th scope="col" className="py-2 font-medium">Career</th>
                  <th scope="col" className="py-2 font-medium text-right">Fit now</th>
                  <th scope="col" className="py-2 font-medium text-right">With these marks</th>
                </tr>
              </thead>
              <tbody>
                {after.map((side) => {
                  const now = before.find((b) => b.title.toLowerCase() === side.title.toLowerCase());
                  const diff = now ? side.fit - now.fit : null;
                  return (
                    <tr key={side.title} className="border-t border-slate-100">
                      <th scope="row" className="py-2 text-left font-medium text-slate-900">{side.title}</th>
                      <td className="py-2 text-right font-mono tabular-nums text-slate-600">
                        {now ? `${now.fit}%` : 'New'}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {side.fit}%
                        {diff !== null && diff !== 0 && (
                          <span className={`ml-2 text-xs ${diff > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {diff > 0 ? `+${diff}` : diff}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {result.recommendation && <p className="text-sm text-slate-700 leading-relaxed">{result.recommendation}</p>}
          </div>
        )}
      </div>
    </Card>
  );
}
