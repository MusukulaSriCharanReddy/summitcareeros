import { CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import { buildRoadmapIcs, WEEKLY_CHECKIN_COUNT } from '../../lib/calendar.ts';
import type { StrategistResult } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Parses a yyyy-mm-dd input value as a local date (null when invalid). */
export function parseLocalDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Downloads the roadmap as an .ics file with phase dates and weekly reminders. */
export function CalendarExportCard({ strategist }: { strategist: StrategistResult }) {
  const [start, setStart] = useState(todayIso);
  const startDate = parseLocalDate(start);

  const download = () => {
    if (!startDate) return;
    const ics = buildRoadmapIcs(strategist, startDate);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'summit-roadmap.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Card className="space-y-4">
      <SectionHeader
        title="Get reminders on your phone"
        description={`Adds each roadmap phase to your calendar, plus a weekly 6 PM check-in for ${WEEKLY_CHECKIN_COUNT} weeks.`}
      />
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor="calendar-start" className="block text-xs font-medium text-slate-700">
            Start date
          </label>
          <input
            id="calendar-start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
        </div>
        <button
          type="button"
          onClick={download}
          disabled={!startDate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          <span>Download calendar (.ics)</span>
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Opens in Google Calendar, Apple Calendar or Outlook. On Android, open the downloaded file, or import it at
        calendar.google.com under Settings, Import. Nothing is uploaded.
      </p>
    </Card>
  );
}
