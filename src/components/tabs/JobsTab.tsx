import type {
  ScoutCoachResult,
  StrategistResult,
  TrackerItem,
  UserProfile,
} from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { ApplicationTrackerCard } from './ApplicationTrackerCard.tsx';
import { LiveScoutCard } from './LiveScoutCard.tsx';
import { OpportunityMatcherCard } from './OpportunityMatcherCard.tsx';

/** Props for the Tab 7 Internships & Jobs view. */
export interface JobsTabProps {
  profile: UserProfile;
  strategist: StrategistResult;
  scoutCoach: ScoutCoachResult;
  tracker: TrackerItem[];
  onAddTrackerItem: (item: Omit<TrackerItem, 'id'>) => void;
  onUpdateTrackerItem: (id: string, patch: Partial<TrackerItem>) => void;
  onDeleteTrackerItem: (id: string) => void;
}

/** Tab 7: Readiness snapshot, AI opportunity matcher, and application tracker. */
export function JobsTab({
  profile,
  strategist,
  scoutCoach,
  tracker,
  onAddTrackerItem,
  onUpdateTrackerItem,
  onDeleteTrackerItem,
}: JobsTabProps) {
  return (
    <div className="space-y-8">
      <Card className="space-y-5">
        <SectionHeader
          title="Readiness snapshot"
          description={`Where you stand today for ${strategist.chosen_career}.`}
          action={
            <div className="text-2xl font-mono tabular-nums font-semibold text-sky-700">
              {scoutCoach.readiness.score}/100
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-emerald-800">What you already bring</h3>
            <ul className="space-y-2">
              {scoutCoach.readiness.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="text-emerald-600 mt-0.5 shrink-0">+</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-amber-800">Gaps to focus on next</h3>
            <ul className="space-y-2">
              {scoutCoach.readiness.gaps.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="text-amber-600 mt-0.5 shrink-0">–</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      <LiveScoutCard profile={profile} career={strategist.chosen_career} />

      <OpportunityMatcherCard profile={profile} strategist={strategist} />

      <ApplicationTrackerCard
        tracker={tracker}
        onAddTrackerItem={onAddTrackerItem}
        onUpdateTrackerItem={onUpdateTrackerItem}
        onDeleteTrackerItem={onDeleteTrackerItem}
      />
    </div>
  );
}
