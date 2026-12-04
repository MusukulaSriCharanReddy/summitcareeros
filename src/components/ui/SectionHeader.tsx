import type { ReactNode } from 'react';

/** Props for the SectionHeader heading + subtitle block. */
export interface SectionHeaderProps {
  title: string;
  description?: string;
  size?: 'xl' | 'lg';
  action?: ReactNode;
}

/** Standardized section heading with optional description and right-aligned action slot. */
export function SectionHeader({ title, description, size = 'xl', action }: SectionHeaderProps) {
  const headingClass =
    size === 'xl' ? 'text-xl font-semibold text-slate-900' : 'text-lg font-semibold text-slate-900';

  if (action) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className={headingClass}>{title}</h2>
          {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
    );
  }

  return (
    <div>
      <h2 className={headingClass}>{title}</h2>
      {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
    </div>
  );
}
