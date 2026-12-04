import type { StrategistResult } from '../types/career.ts';

const DAY_MS = 86_400_000;
const DAYS_PER_UNIT: Record<'week' | 'month' | 'year', number> = { week: 7, month: 30, year: 365 };
/** Number of weekly check-in reminders in the exported calendar (about six months). */
export const WEEKLY_CHECKIN_COUNT = 26;

/**
 * Reads where a roadmap phase starts from text such as "Months 1-3", "Weeks 5–8" or "Year 2".
 * Returns days after the plan start, or null when the text has no number.
 */
export function parseTimeframeStartDays(timeframe: string): number | null {
  const text = timeframe.toLowerCase();
  const num = text.match(/\d+/);
  if (!num) return null;
  const first = Number(num[0]);
  const unit: keyof typeof DAYS_PER_UNIT = /week/.test(text) ? 'week' : /year/.test(text) ? 'year' : 'month';
  return Math.max(0, first - 1) * DAYS_PER_UNIT[unit];
}

/** Escapes text for an iCalendar TEXT value. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Folds a content line so no physical line is longer than 60 characters (RFC 5545 style). */
function foldLine(line: string): string {
  const chars = Array.from(line);
  if (chars.length <= 60) return line;
  const parts: string[] = [];
  for (let i = 0; i < chars.length; i += 60) parts.push(chars.slice(i, i + 60).join(''));
  return parts.join('\r\n ');
}

function ymd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * Builds an .ics calendar: one all-day event per roadmap phase plus a weekly
 * 6 PM check-in reminder for about six months. Nothing leaves the browser.
 */
export function buildRoadmapIcs(strategist: StrategistResult, startDate: Date, now = new Date()): string {
  const stamp = utcStamp(now);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Summit AI Career OS//Roadmap//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  strategist.roadmap.forEach((phase, i) => {
    const offset = parseTimeframeStartDays(phase.timeframe) ?? i * 90;
    const day = new Date(startDate.getTime() + offset * DAY_MS);
    const next = new Date(day.getTime() + DAY_MS);
    const details = [
      `Timeframe: ${phase.timeframe}`,
      ...phase.goals.map((g) => `- ${g}`),
      `Milestone: ${phase.milestone}`,
    ].join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:summit-phase-${i + 1}-${stamp}@summit-career-os`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(day)}`,
      `DTEND;VALUE=DATE:${ymd(next)}`,
      `SUMMARY:${escapeIcsText(`Summit Phase ${i + 1}: ${phase.phase}`)}`,
      `DESCRIPTION:${escapeIcsText(details)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-PT12H',
      `DESCRIPTION:${escapeIcsText(`Phase ${i + 1} starts tomorrow`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push(
    'BEGIN:VEVENT',
    `UID:summit-weekly-${stamp}@summit-career-os`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${ymd(startDate)}T180000`,
    'DURATION:PT30M',
    `RRULE:FREQ=WEEKLY;COUNT=${WEEKLY_CHECKIN_COUNT}`,
    `SUMMARY:${escapeIcsText(`Summit weekly check-in: ${strategist.chosen_career}`)}`,
    `DESCRIPTION:${escapeIcsText("Open Summit and tick off this week's roadmap goals.")}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT15M',
    'DESCRIPTION:Summit weekly check-in',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  );

  return lines.map(foldLine).join('\r\n') + '\r\n';
}
