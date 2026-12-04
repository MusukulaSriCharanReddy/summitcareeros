import { getStageLabel } from '../data/catalog.ts';
import { formatMarksCompact } from '../lib/marks.ts';
import type { PlanProgressSummary } from '../lib/progress.ts';
import type { ScoutCoachResult, StrategistResult, UserProfile } from '../types/career.ts';

/** Props for the top DashboardOverviewCard summary banner. */
export interface DashboardOverviewCardProps {
  profile: UserProfile;
  strategist: StrategistResult;
  scoutCoach: ScoutCoachResult;
  progress: PlanProgressSummary;
}

/** Top summary card displaying student path, readiness score, plan progress bar, and next step. */
export function DashboardOverviewCard({
  profile,
  strategist,
  scoutCoach,
  progress,
}: DashboardOverviewCardProps) {
  const { completedCount, totalCount, progressPct } = progress;
  const compactMarks = formatMarksCompact(profile.marks);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 sm:p-8 space-y-6 print-break-avoid">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>{getStageLabel(profile.stage)}</span>
            {profile.details && (
              <>
                <span aria-hidden="true">·</span>
                <span>{profile.details}</span>
              </>
            )}
            {profile.location && (
              <>
                <span aria-hidden="true">·</span>
                <span>{profile.location}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{profile.hoursPerWeek} hrs/week</span>
          </div>

          {compactMarks && (
            <p className="text-xs font-mono tabular-nums text-slate-500 leading-relaxed">
              {compactMarks}
            </p>
          )}

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {profile.name}’s path → <span className="text-sky-700">{strategist.chosen_career}</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {strategist.summary}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 lg:w-64 shrink-0 lg:border-l lg:border-slate-100 lg:pl-6">
          <div className="space-y-1">
            <div className="text-xs text-slate-500">Readiness score</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono tabular-nums font-semibold text-slate-900">
                {scoutCoach.readiness.score}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Plan progress</span>
              <span className="font-mono tabular-nums font-semibold text-sky-700">
                {progressPct}%
              </span>
            </div>
            <div
              className="h-2 bg-slate-100 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall career plan progress"
            >
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-400">
              {completedCount} of {totalCount} steps done
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-xl bg-sky-50/80 border border-sky-200/80 space-y-1">
        <div className="text-xs font-semibold text-sky-800">Most important next step</div>
        <p className="text-sm sm:text-[15px] text-slate-900 leading-relaxed">
          {strategist.next_step_advice}
        </p>
      </div>
    </section>
  );
}
