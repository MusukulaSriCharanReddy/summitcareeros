/** Props for the calm centered EmptyState block. */
export interface EmptyStateProps {
  title?: string;
  description: string;
  variant?: 'card' | 'subtle';
}

/** Reusable empty-state message used when a list or log has no items yet. */
export function EmptyState({ title, description, variant = 'subtle' }: EmptyStateProps) {
  if (variant === 'card') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-600">
        {title && <p className="font-medium text-slate-800 mb-1">{title}</p>}
        <p>{description}</p>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 rounded-xl bg-slate-50/70 border border-slate-200/70 text-center space-y-1">
      {title && <p className="text-sm font-medium text-slate-700">{title}</p>}
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}
