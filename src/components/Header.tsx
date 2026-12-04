import { Moon, Printer, RotateCcw, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.ts';

/** Props for the sticky top application Header bar. */
export interface HeaderProps {
  hasPlan: boolean;
  onNewProfile: () => void;
  onSavePdf: () => void;
}

/** Minimal alpine mountain-peak SVG brand mark for Summit. */
export function MountainPeakLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 22L11.2 8.2C11.6 7.5 12.6 7.5 13 8.2L16.7 14.8L19.1 11.4C19.5 10.8 20.4 10.8 20.8 11.4L24.5 22H3.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-sky-600"
      />
      <path
        d="M9.6 13.6L12.1 15.1L14.5 13.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-sky-600"
      />
    </svg>
  );
}

/** Top navigation bar displaying the Summit wordmark, New profile button, and Save as PDF button. */
export function Header({ hasPlan, onNewProfile, onSavePdf }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <header className="sticky top-0 z-30 header-surface backdrop-blur-md border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <MountainPeakLogo className="w-6 h-6 shrink-0" />
          <span className="font-display font-semibold text-slate-900 text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0">
            Summit · AI Career OS
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={nextLabel}
            title={nextLabel}
            className="inline-flex items-center justify-center w-9 h-9 text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          {hasPlan && (
            <button
              type="button"
              onClick={onNewProfile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New profile</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSavePdf}
            disabled={!hasPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save as PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}
