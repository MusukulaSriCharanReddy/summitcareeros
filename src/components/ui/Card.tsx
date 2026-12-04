import type { ReactNode } from 'react';

/** Props for the shared alpine-styled Card surface. */
export interface CardProps {
  as?: 'section' | 'article' | 'div';
  variant?: 'default' | 'highlight';
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-white rounded-2xl border border-slate-200/80 p-6',
  highlight: 'rounded-2xl p-6 bg-sky-50/60 border border-sky-200/90',
};

/** Consistent rounded card container used across Summit screens and tabs. */
export function Card({
  as: Component = 'section',
  variant = 'default',
  className = '',
  children,
}: CardProps) {
  return (
    <Component className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}>{children}</Component>
  );
}
