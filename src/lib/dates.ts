import { DEADLINE_SOON_DAYS } from './constants.ts';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** Formatted countdown label and Tailwind text tone for a tracker deadline. */
export interface DaysLeftInfo {
  label: string;
  tone: string;
}

/** Computes a human-readable countdown label and visual tone from an ISO YYYY-MM-DD deadline. */
export function getDaysLeftInfo(deadline: string): DaysLeftInfo {
  if (!deadline) {
    return { label: 'No date set', tone: 'text-slate-400' };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { label: 'Invalid date', tone: 'text-slate-400' };
  }
  const diffDays = Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
  if (diffDays < 0) {
    return {
      label: `${Math.abs(diffDays)}d overdue`,
      tone: 'text-rose-700 font-medium',
    };
  }
  if (diffDays === 0) {
    return { label: 'Due today', tone: 'text-amber-700 font-semibold' };
  }
  if (diffDays <= DEADLINE_SOON_DAYS) {
    return { label: `${diffDays}d left`, tone: 'text-amber-700 font-medium' };
  }
  return { label: `${diffDays}d left`, tone: 'text-emerald-700 font-medium' };
}
