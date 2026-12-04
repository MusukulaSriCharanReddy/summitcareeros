import { RIASEC_ITEMS } from '../data/catalog.ts';
import { RIASEC_ANSWERS } from '../lib/constants.ts';
import type { RiasecAnswer, RiasecKey } from '../types/career.ts';

/** Props for Section 3 of the onboarding form (RIASEC interest check). */
export interface RiasecCheckSectionProps {
  riasec: Record<RiasecKey, RiasecAnswer>;
  onChange: (key: RiasecKey, answer: RiasecAnswer) => void;
}

/** Six-item Quick Interest Check (RIASEC) segmented selector group. */
export function RiasecCheckSection({ riasec, onChange }: RiasecCheckSectionProps) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">3. Quick interest check</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          How much do you enjoy each kind of activity? There are no right or wrong answers.
        </p>
      </div>

      <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
        {RIASEC_ITEMS.map((item) => {
          const current = riasec[item.key];
          return (
            <div
              key={item.key}
              className="p-4 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">{item.statement}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.label}</p>
              </div>

              <div
                role="group"
                aria-label={item.statement}
                className="inline-flex p-1 bg-slate-100/90 rounded-lg shrink-0 self-start sm:self-center"
              >
                {RIASEC_ANSWERS.map((ans) => {
                  const active = current === ans;
                  return (
                    <button
                      key={ans}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange(item.key, ans)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-sky-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {ans}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
