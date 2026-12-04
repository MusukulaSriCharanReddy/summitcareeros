// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GradeConverter } from '../src/components/GradeConverter.tsx';
import { parseLocalDate } from '../src/components/tabs/CalendarExportCard.tsx';
import { PARENT_HEADINGS, ParentViewCard, parentSummaryText } from '../src/components/tabs/ParentViewCard.tsx';
import { currentTopTwo, marksChanged, WhatIfCard } from '../src/components/tabs/WhatIfCard.tsx';
import { SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import { buildRoadmapIcs, escapeIcsText, parseTimeframeStartDays } from '../src/lib/calendar.ts';
import { gradeToPercent, parseGradeInput } from '../src/lib/grades.ts';
import { sanitizeParentOutput } from '../src/server/insightsHelpers.ts';
import { validateParentRequest } from '../src/server/validation.ts';
import type { ParentSummary, StrategistResult } from '../src/types/career.ts';

afterEach(() => cleanup());

const STRATEGIST: StrategistResult = {
  summary: 'Strong maths.',
  careers: [
    { title: 'Software Engineer', fit: 92, why: 'Maths 92', type: 'Established', entry_route: 'MPC', salary_india: 'Approx.', outlook: 'Strong' },
    { title: 'Data Scientist', fit: 85, why: 'Maths', type: 'Emerging', entry_route: 'MPC', salary_india: 'Approx.', outlook: 'Growing' },
  ],
  chosen_career: 'Software Engineer',
  next_step_advice: 'Choose MPC.',
  roadmap: [
    { phase: 'Foundations, basics', timeframe: 'Months 1-3', goals: ['Learn Python; daily'], milestone: 'First program' },
    { phase: 'Projects', timeframe: 'Months 4-6', goals: ['Build 2 apps'], milestone: 'Portfolio' },
    { phase: 'Later', timeframe: 'When ready', goals: ['Apply'], milestone: 'Offer' },
  ],
  alternatives: [],
  skills: [],
  daily_plan: [],
  projects: [],
};

describe('grade converter logic', () => {
  it('parses grade points and letter grades, rejects bad input', () => {
    expect(parseGradeInput('8.5')).toBe(8.5);
    expect(parseGradeInput('a+')).toBe(9);
    expect(parseGradeInput('O')).toBe(10);
    expect(parseGradeInput('11')).toBeNull();
    expect(parseGradeInput('abc')).toBeNull();
    expect(parseGradeInput('')).toBeNull();
  });

  it('converts with each rule and keeps the result between 0 and 100', () => {
    expect(gradeToPercent(8.5, 'jntuh')).toBe(80);
    expect(gradeToPercent(8, 'cbse')).toBe(76);
    expect(gradeToPercent(8, 'aicte')).toBe(72.5);
    expect(gradeToPercent(0, 'jntuh')).toBe(0);
    expect(gradeToPercent(10, 'cbse')).toBe(95);
  });

  it('fills the chosen subject when "Use this mark" is pressed', () => {
    const onUse = vi.fn();
    render(<GradeConverter targets={['DSA', 'DBMS']} onUse={onUse} />);
    fireEvent.change(screen.getByLabelText(/Grade \(0–10/), { target: { value: '8.5' } });
    expect(screen.getByText('80')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Subject to fill'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Use this mark/ }));
    expect(onUse).toHaveBeenCalledWith(1, 80);
  });

  it('shows an error for an invalid grade', () => {
    render(<GradeConverter targets={['DSA']} onUse={() => {}} />);
    fireEvent.change(screen.getByLabelText(/Grade \(0–10/), { target: { value: 'Z' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/0 to 10/);
  });
});

describe('calendar export', () => {
  it('reads phase start offsets from timeframe text', () => {
    expect(parseTimeframeStartDays('Months 1-3')).toBe(0);
    expect(parseTimeframeStartDays('Month 4–6')).toBe(90);
    expect(parseTimeframeStartDays('Weeks 5-8')).toBe(28);
    expect(parseTimeframeStartDays('Year 2')).toBe(365);
    expect(parseTimeframeStartDays('When ready')).toBeNull();
  });

  it('escapes iCalendar text', () => {
    expect(escapeIcsText('a, b; c\\d\nnext')).toBe('a\\, b\\; c\\\\d\\nnext');
  });

  it('builds a valid calendar with one event per phase and a weekly reminder', () => {
    const ics = buildRoadmapIcs(STRATEGIST, new Date(2026, 11, 7), new Date(Date.UTC(2026, 11, 4)));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(4);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261207');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270307');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;COUNT=26');
    expect(ics).toContain('Foundations\\, basics');
    expect(ics.split('\r\n').every((line) => Array.from(line).length <= 61)).toBe(true);
  });

  it('parses the start date input as a local date', () => {
    expect(parseLocalDate('2026-12-07')?.getDate()).toBe(7);
    expect(parseLocalDate('07/12/2026')).toBeNull();
  });
});

describe('what-if simulator', () => {
  it('uses the comparison for current fits and detects changed marks', () => {
    expect(currentTopTwo(STRATEGIST)).toEqual([
      { title: 'Software Engineer', fit: 92 },
      { title: 'Data Scientist', fit: 85 },
    ]);
    const marks = { subjects: [{ subject: 'Maths', score: 92 }] };
    expect(marksChanged(marks, { subjects: [{ subject: 'Maths', score: 92 }] })).toBe(false);
    expect(marksChanged(marks, { subjects: [{ subject: 'Maths', score: 70 }] })).toBe(true);
  });

  it('shows a slider per subject and enables the check only after a change', () => {
    render(<WhatIfCard profile={SAMPLE_STUDENT_PROFILE} strategist={STRATEGIST} />);
    const button = screen.getByRole('button', { name: /See what changes/ });
    expect(button).toBeDisabled();
    const sliders = screen.getAllByRole('slider');
    expect(sliders.length).toBe(SAMPLE_STUDENT_PROFILE.marks?.subjects.length);
    fireEvent.change(sliders[0], { target: { value: '60' } });
    expect(button).toBeEnabled();
  });

  it('asks for marks when the profile has none', () => {
    render(<WhatIfCard profile={{ ...SAMPLE_STUDENT_PROFILE, marks: undefined }} strategist={STRATEGIST} />);
    expect(screen.getByText(/Add subject marks/)).toBeInTheDocument();
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });
});

describe('parent view', () => {
  const SUMMARY: ParentSummary = {
    language: 'te',
    headline: 'రవికి ఇంజినీరింగ్ సరిపోతుంది.',
    what_we_found: 'లెక్కల్లో 92 మార్కులు.',
    why_this_path: 'కంప్యూటర్లు ఇష్టం.',
    next_steps: ['MPC తీసుకోవాలి.'],
    time_and_money: 'నాలుగు సంవత్సరాలు.',
    reassurance: 'కుటుంబం కలిసి నిర్ణయిస్తుంది.',
    questions_to_ask: ['ఏ కాలేజీ మంచిది?'],
  };

  it('joins the explanation with headings in the parent language', () => {
    const text = parentSummaryText(SUMMARY);
    expect(text).toContain(PARENT_HEADINGS.te.found);
    expect(text).toContain('1. MPC తీసుకోవాలి.');
  });

  it('validates the language and bounds the model output', () => {
    expect(validateParentRequest({ language: 'te' }).ok).toBe(false);
    const clean = sanitizeParentOutput(
      { headline: 'x'.repeat(500), next_steps: ['a', '', 'b', 'c', 'd', 'e'], questions_to_ask: 'not a list' },
      'hi'
    );
    expect(clean.language).toBe('hi');
    expect(clean.headline.length).toBe(200);
    expect(clean.next_steps).toEqual(['a', 'b', 'c', 'd']);
    expect(clean.questions_to_ask).toEqual([]);
  });

  it('offers Telugu, Hindi and English with Telugu selected first', () => {
    render(<ParentViewCard profile={SAMPLE_STUDENT_PROFILE} strategist={STRATEGIST} />);
    expect(screen.getByRole('button', { name: /తెలుగు/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /हिन्दी/ }));
    expect(screen.getByRole('button', { name: /हिन्दी/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Explain the plan/ })).toBeInTheDocument();
  });
});
