import { ExternalLink } from 'lucide-react';
import { RESOURCES_BY_ID } from '../../data/catalog.ts';
import { SKILL_MAX_LEVEL } from '../../lib/constants.ts';
import type { StrategistResult, UserProfile } from '../../types/career.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card } from '../ui/Card.tsx';
import { Checkbox } from '../ui/Checkbox.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { SkillPulseCard } from './SkillPulseCard.tsx';

/** Props for the Tab 3 Learn & Upskill view. */
export interface LearnTabProps {
  profile?: UserProfile;
  strategist: StrategistResult;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}

/** Tab 3: Skill gap progress bars with verified resource links and a 7-day starter checklist. */
export function LearnTab({ profile, strategist, checks, onToggleCheck }: LearnTabProps) {
  return (
    <div className="space-y-8">
      {profile && <SkillPulseCard profile={profile} career={strategist.chosen_career} />}

      <Card className="space-y-6">
        <SectionHeader
          title="Skill map & verified resources"
          description="Current level vs. target level (out of 5). Every link comes from Summit’s verified free & trusted resource directory."
        />

        <div className="divide-y divide-slate-100">
          {strategist.skills.map((skill) => {
            const currentPct = (skill.current / SKILL_MAX_LEVEL) * 100;
            const targetPct = (skill.target / SKILL_MAX_LEVEL) * 100;
            const verifiedResources = skill.resource_ids
              .map((id) => RESOURCES_BY_ID[id])
              .filter(Boolean);
            const priorityTone =
              skill.priority === 'High' ? 'sky' : skill.priority === 'Medium' ? 'neutral' : 'muted';

            return (
              <div key={skill.name} className="py-5 first:pt-1 last:pb-1 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-slate-900">{skill.name}</h3>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <Badge tone={priorityTone}>{skill.priority} priority</Badge>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-600">
                    Current {skill.current}/{SKILL_MAX_LEVEL} → Target {skill.target}/
                    {SKILL_MAX_LEVEL}
                  </div>
                </div>

                {/* Dual visual bar: target track in light sky, current progress in solid sky */}
                <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-sky-200 rounded-full"
                    style={{ width: `${targetPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 bg-sky-600 rounded-full transition-all duration-300"
                    style={{ width: `${currentPct}%` }}
                  />
                </div>

                {verifiedResources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                    <span className="text-xs text-slate-500">Learn with:</span>
                    {verifiedResources.map((res) => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 hover:underline underline-offset-2"
                      >
                        <span>{res.title}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-5">
        <SectionHeader
          title="Your 7-day starter plan"
          description="Small daily actions sized for your weekly schedule. Check off each day as you go."
        />

        <ul className="divide-y divide-slate-100">
          {strategist.daily_plan.map((item, idx) => {
            const checkKey = `daily-${idx}`;
            const isChecked = Boolean(checks[checkKey]);
            return (
              <li key={checkKey}>
                <Checkbox
                  checked={isChecked}
                  onChange={() => onToggleCheck(checkKey)}
                  className="py-3.5 -mx-3 px-3"
                  trailing={
                    <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0 pt-0.5">
                      {item.minutes} min
                    </span>
                  }
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium text-sky-700">{item.day}</div>
                    <p
                      className={`text-sm leading-relaxed ${
                        isChecked ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {item.task}
                    </p>
                  </div>
                </Checkbox>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
