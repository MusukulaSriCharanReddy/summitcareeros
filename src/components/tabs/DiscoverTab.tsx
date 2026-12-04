import { RIASEC_ITEMS } from '../../data/catalog.ts';
import { RIASEC_SCORE_MAP } from '../../lib/constants.ts';
import type { InsightsResult, StrategistResult, UserProfile } from '../../types/career.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { CompareTopTwo, GrowthPath, LearnFromMistakes } from './DiscoverInsights.tsx';
import { ParentViewCard } from './ParentViewCard.tsx';
import { WhatIfCard } from './WhatIfCard.tsx';

/** Props for the Tab 1 Discover career recommendations view. */
export interface DiscoverTabProps {
  profile: UserProfile;
  strategist: StrategistResult;
  insights?: InsightsResult;
}

/** Tab 1: Top-2 comparison, 4 matched careers, 5-year growth path, common mistakes, and RIASEC summary. */
export function DiscoverTab({ profile, strategist, insights }: DiscoverTabProps) {
  const chosenLower = strategist.chosen_career.trim().toLowerCase();

  return (
    <div className="space-y-8">
      {insights && <CompareTopTwo insights={insights} />}

      <WhatIfCard profile={profile} strategist={strategist} insights={insights} />

      <ParentViewCard profile={profile} strategist={strategist} />

      <section className="space-y-4">
        <SectionHeader
          title="Recommended career paths"
          description="Four realistic options matched to your interests, strengths, and stage. Salaries are approximate India ranges."
        />

        <div className="space-y-4">
          {strategist.careers.map((career, idx) => {
            const isBestFit = idx === 0 || career.title.trim().toLowerCase() === chosenLower;

            return (
              <Card
                key={career.title}
                as="article"
                variant={isBestFit ? 'highlight' : 'default'}
                className="transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {isBestFit && (
                        <>
                          <Badge tone="sky" className="font-semibold">
                            Best fit
                          </Badge>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{career.type} field</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{career.title}</h3>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-2xl font-mono tabular-nums font-semibold text-sky-700">
                      {career.fit}%
                    </div>
                    <div className="text-xs text-slate-500">Profile fit</div>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-700 leading-relaxed">{career.why}</p>

                <dl className="mt-5 pt-5 border-t border-slate-200/70 grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">How to get in</dt>
                    <dd className="mt-1 text-sm text-slate-900 leading-relaxed">
                      {career.entry_route}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Approx. salary (India)</dt>
                    <dd className="mt-1 text-sm font-mono tabular-nums text-slate-900">
                      {career.salary_india}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Future outlook</dt>
                    <dd className="mt-1 text-sm text-slate-900 leading-relaxed">
                      {career.outlook}
                    </dd>
                  </div>
                </dl>
              </Card>
            );
          })}
        </div>
      </section>

      {insights && <GrowthPath insights={insights} career={strategist.chosen_career} />}
      {insights && <LearnFromMistakes insights={insights} />}

      <Card className="space-y-5">
        <SectionHeader
          size="lg"
          title="Your interest-check summary"
          description="Based on your Quick Interest Check (RIASEC) answers."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          {RIASEC_ITEMS.map((item) => {
            const answer = profile.riasec[item.key];
            const pct = RIASEC_SCORE_MAP[answer];
            const tone = answer === 'Love it' ? 'sky' : answer === 'Somewhat' ? 'neutral' : 'muted';

            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-900">
                    {item.label}{' '}
                    <span className="font-normal text-slate-500">· {item.statement}</span>
                  </span>
                  <Badge tone={tone} className="shrink-0">
                    {answer}
                  </Badge>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      answer === 'Love it'
                        ? 'bg-sky-600'
                        : answer === 'Somewhat'
                          ? 'bg-sky-300'
                          : 'bg-slate-200'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
