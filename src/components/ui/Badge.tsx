import type { ReactNode } from 'react';

/** Visual text tone options for quiet, zero-pill status labels. */
export type BadgeTone = 'sky' | 'emerald' | 'amber' | 'rose' | 'neutral' | 'muted';

/** Props for the quiet typographic Badge indicator. */
export interface BadgeProps {
  tone?: BadgeTone;
  mono?: boolean;
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  sky: 'text-sky-700',
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
  rose: 'text-rose-700',
  neutral: 'text-slate-600',
  muted: 'text-slate-400',
};

/** Calm typographic status/priority label following Summit's zero-pill aesthetic. */
export function Badge({ tone = 'neutral', mono = false, className = '', children }: BadgeProps) {
  return (
    <span
      className={`text-xs font-medium ${mono ? 'font-mono tabular-nums' : ''} ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
