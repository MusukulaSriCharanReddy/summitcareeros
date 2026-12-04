import type { InsightsResult } from '../../types/career.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

const COMPARE_ROWS: { key: keyof InsightsResult['comparison'][number]; label: string }[] = [
  { key: 'why_it_fits', label: 'Why it fits you' },
  { key: 'entry_route', label: 'Entry route in India' },
  { key: 'years_to_first_job', label: 'Time to first job' },
  { key: 'salary_start', label: 'Approx. starting salary' },
  { key: 'salary_5yr', label: 'Approx. after 5 years' },
  { key: 'demand_outlook', label: 'Demand outlook' },
  { key: 'biggest_risk', label: 'Biggest risk' },
  { key: 'choose_if', label: 'Choose this if…' },
];

/** Side-by-side comparison of the two best-fit careers. */
export function CompareTopTwo({ insights }: { insights: InsightsResult }) {
  const [a, b] = insights.comparison;
  if (!a || !b) return null;
  return (
    <Card variant="highlight" className="space-y-5">
      <SectionHeader
        title="Compare your top 2"
        description="Your two best-fit careers, side by side. Salaries are approximate India ranges."
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm border-collapse">
          <caption className="sr-only">Comparison of {a.title} and {b.title}</caption>
          <thead>
            <tr className="border-b border-slate-200">
              <th scope="col" className="w-1/4 py-3 pr-4 text-left text-xs font-medium text-slate-500">
                &nbsp;
              </th>
              {[a, b].map((side, i) => (
                <th key={side.title} scope="col" className="py-3 px-4 text-left align-bottom">
                  <div className="text-xs font-medium text-sky-700">{i === 0 ? 'Best fit' : 'Runner-up'}</div>
                  <div className="text-lg font-semibold text-slate-900">{side.title}</div>
                  <div className="font-mono tabular-nums text-sky-700">{side.fit}% fit</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((row) => (
              <tr key={row.key} className="border-b border-slate-100 align-top">
                <th scope="row" className="py-3 pr-4 text-left text-xs font-medium text-slate-500">
                  {row.label}
                </th>
                <td className="py-3 px-4 text-slate-800 leading-relaxed">{String(a[row.key])}</td>
                <td className="py-3 px-4 text-slate-800 leading-relaxed">{String(b[row.key])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {insights.recommendation && (
        <p className="text-sm text-slate-800 leading-relaxed border-l-2 border-sky-500 pl-4">
          {insights.recommendation}
        </p>
      )}
    </Card>
  );
}

/** Year-by-year growth timeline for the top career. */
export function GrowthPath({ insights, career }: { insights: InsightsResult; career: string }) {
  if (insights.growth_path.length === 0) return null;
  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Your 5-year growth path"
        description={`A realistic path toward ${career}, starting from where you are today.`}
        action={<Badge tone="amber">Estimate</Badge>}
      />
      <ol className="relative border-l border-slate-200 ml-2 space-y-6">
        {insights.growth_path.map((y) => (
          <li key={y.year} className="pl-6 relative">
            <span
              aria-hidden="true"
              className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-sky-600 ring-4 ring-sky-500/30"
            />
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <h3 className="text-sm font-semibold text-slate-900">
                Year {y.year} · {y.likely_role}
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">{y.approx_salary}</span>
            </div>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">{y.milestone}</p>
            {y.skills.length > 0 && (
              <p className="mt-1 text-xs text-slate-500">Skills: {y.skills.join(' · ')}</p>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Common mistakes others make on this path, and how this plan avoids them. */
export function LearnFromMistakes({ insights }: { insights: InsightsResult }) {
  if (insights.mistakes.length === 0) return null;
  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Learn from others' mistakes"
        description="Common patterns students on this path fall into. General patterns, not stories about real people."
      />
      <ul className="divide-y divide-slate-100">
        {insights.mistakes.map((m, i) => (
          <li key={i} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-start gap-2">
              <span className="font-mono tabular-nums text-xs font-semibold text-rose-600 mt-0.5">
                0{i + 1}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">{m.mistake}</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              <span className="sr-only">Why it happens: </span>
              {m.why_it_happens}
            </p>
            <p className="text-sm text-emerald-700 leading-relaxed">
              <span className="font-medium">How you avoid it: </span>
              {m.how_to_avoid}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
