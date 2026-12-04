import type { ScoutCoachResult, StrategistResult } from '../types/career.ts';

/** Aggregated completion metrics across roadmap goals, 7-day tasks, and weekly tasks. */
export interface PlanProgressSummary {
  completedCount: number;
  totalCount: number;
  progressPct: number;
}

/** Computes dynamic overall plan completion percentage from tracked checkbox keys. */
export function calculatePlanProgress(
  strategist: StrategistResult,
  scoutCoach: ScoutCoachResult,
  checks: Record<string, boolean>
): PlanProgressSummary {
  const allCheckKeys: string[] = [];
  strategist.roadmap.forEach((phase, pIdx) => {
    phase.goals.forEach((_, gIdx) => {
      allCheckKeys.push(`roadmap-${pIdx}-${gIdx}`);
    });
  });
  strategist.daily_plan.forEach((_, dIdx) => {
    allCheckKeys.push(`daily-${dIdx}`);
  });
  scoutCoach.weekly_plan.forEach((_, wIdx) => {
    allCheckKeys.push(`weekly-${wIdx}`);
  });

  const completedCount = allCheckKeys.filter((k) => Boolean(checks[k])).length;
  const totalCount = allCheckKeys.length || 1;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return { completedCount, totalCount, progressPct };
}
