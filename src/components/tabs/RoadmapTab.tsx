import type { StrategistResult } from '../../types/career.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card } from '../ui/Card.tsx';
import { Checkbox } from '../ui/Checkbox.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { CalendarExportCard } from './CalendarExportCard.tsx';

/** Props for the Tab 2 interactive 4-phase Roadmap view. */
export interface RoadmapTabProps {
  strategist: StrategistResult;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}

/** Tab 2: Interactive 4-phase goal checklist, milestones, and backup career alternatives. */
export function RoadmapTab({ strategist, checks, onToggleCheck }: RoadmapTabProps) {
  return (
    <div className="space-y-8">
      <CalendarExportCard strategist={strategist} />

      <section className="space-y-4">
        <SectionHeader
          title="Your 4-phase roadmap"
          description="Tick off goals as you complete them. Your top progress bar updates automatically."
        />

        <div className="relative space-y-5">
          {strategist.roadmap.map((phase, phaseIdx) => {
            const completedInPhase = phase.goals.filter(
              (_, goalIdx) => checks[`roadmap-${phaseIdx}-${goalIdx}`]
            ).length;

            return (
              <Card key={`${phase.phase}-${phaseIdx}`} as="div" className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Badge tone="sky" mono>
                        Phase 0{phaseIdx + 1}
                      </Badge>
                      <span aria-hidden="true">·</span>
                      <span>{phase.timeframe}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mt-0.5">{phase.phase}</h3>
                  </div>

                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {completedInPhase}/{phase.goals.length} goals done
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {phase.goals.map((goal, goalIdx) => {
                    const checkKey = `roadmap-${phaseIdx}-${goalIdx}`;
                    const isChecked = Boolean(checks[checkKey]);
                    return (
                      <li key={checkKey}>
                        <Checkbox checked={isChecked} onChange={() => onToggleCheck(checkKey)}>
                          <span
                            className={`text-sm leading-relaxed ${
                              isChecked ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {goal}
                          </span>
                        </Checkbox>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-baseline gap-1.5 text-sm">
                  <span className="font-medium text-sky-800 shrink-0">Milestone:</span>
                  <span className="text-slate-700">{phase.milestone}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <Card className="space-y-4">
        <SectionHeader
          size="lg"
          title="Alternative paths to keep in mind"
          description="Good plans always include thoughtful backup options if your interests evolve."
        />

        <div className="divide-y divide-slate-100">
          {strategist.alternatives.map((alt, idx) => (
            <div key={`${alt.title}-${idx}`} className="py-4 first:pt-1 last:pb-0 space-y-1">
              <h3 className="text-base font-semibold text-slate-900">{alt.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                <span className="font-medium text-slate-800">When to consider: </span>
                {alt.when}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
