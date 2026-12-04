import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/** Props for the accessible custom Checkbox row primitive. */
export interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  trailing?: ReactNode;
  className?: string;
}

/** Accessible keyboard-focusable checkbox row used in Roadmap, Learn, and Weekly Plan checklists. */
export function Checkbox({
  checked,
  onChange,
  children,
  trailing,
  className = 'p-2.5 -mx-2.5',
}: CheckboxProps) {
  return (
    <label
      className={`flex items-start justify-between gap-4 rounded-xl hover:bg-slate-50/90 transition-colors cursor-pointer ${className}`.trim()}
    >
      <div className="flex items-start gap-3">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
        <span
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-sky-600 peer-focus-visible:ring-offset-2 ${
            checked
              ? 'bg-sky-600 border-sky-600 text-white'
              : 'bg-white border-slate-300 text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
        </span>
        <div className="min-w-0">{children}</div>
      </div>
      {trailing}
    </label>
  );
}
