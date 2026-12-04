import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDaysLeftInfo } from '../src/lib/dates.ts';
import { ApiClientError, parseJsonResponse, postJson } from '../src/lib/http.ts';
import { calculatePlanProgress } from '../src/lib/progress.ts';
import { isSafeHttpUrl } from '../src/lib/urls.ts';
import type { ScoutCoachResult, StrategistResult } from '../src/types/career.ts';

function formatOffsetDate(offsetDays: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('dates helper (getDaysLeftInfo)', () => {
  it('handles empty and invalid dates safely', () => {
    expect(getDaysLeftInfo('')).toEqual({ label: 'No date set', tone: 'text-slate-400' });
    expect(getDaysLeftInfo('not-a-date')).toEqual({
      label: 'Invalid date',
      tone: 'text-slate-400',
    });
  });

  it('formats overdue, due today, soon, and distant deadlines with expected tones', () => {
    const overdue = getDaysLeftInfo(formatOffsetDate(-3));
    expect(overdue.label).toBe('3d overdue');
    expect(overdue.tone).toContain('rose');

    const today = getDaysLeftInfo(formatOffsetDate(0));
    expect(today.label).toBe('Due today');
    expect(today.tone).toContain('amber');

    const soon = getDaysLeftInfo(formatOffsetDate(5));
    expect(soon.label).toBe('5d left');
    expect(soon.tone).toContain('amber');

    const future = getDaysLeftInfo(formatOffsetDate(20));
    expect(future.label).toBe('20d left');
    expect(future.tone).toContain('emerald');
  });
});

describe('progress helper (calculatePlanProgress)', () => {
  const strategist: StrategistResult = {
    summary: '',
    careers: [],
    chosen_career: 'Software Engineer',
    next_step_advice: '',
    roadmap: [
      { phase: 'Phase 1', timeframe: 'M1', goals: ['Goal 1', 'Goal 2'], milestone: 'M1 done' },
    ],
    alternatives: [],
    skills: [],
    daily_plan: [
      { day: 'Day 1', task: 'Task 1', minutes: 30 },
      { day: 'Day 2', task: 'Task 2', minutes: 30 },
    ],
    projects: [],
  };

  const scoutCoach: ScoutCoachResult = {
    opportunities: [],
    identity: { headline: '', about: '', resume_bullets: [], portfolio_sections: [] },
    interview: [],
    readiness: { score: 50, strengths: [], gaps: [] },
    weekly_plan: [{ task: 'Weekly 1', pillar: 'Learn', effort: '1 hr' }],
  };

  it('computes 0%, partial, and 100% progress across roadmap, daily, and weekly items', () => {
    expect(calculatePlanProgress(strategist, scoutCoach, {})).toEqual({
      completedCount: 0,
      totalCount: 5,
      progressPct: 0,
    });

    expect(
      calculatePlanProgress(strategist, scoutCoach, {
        'roadmap-0-0': true,
        'daily-1': true,
        'weekly-0': true,
      })
    ).toEqual({
      completedCount: 3,
      totalCount: 5,
      progressPct: 60,
    });

    expect(
      calculatePlanProgress(strategist, scoutCoach, {
        'roadmap-0-0': true,
        'roadmap-0-1': true,
        'daily-0': true,
        'daily-1': true,
        'weekly-0': true,
      })
    ).toEqual({
      completedCount: 5,
      totalCount: 5,
      progressPct: 100,
    });
  });

  it('avoids division by zero when a plan has no checkable items', () => {
    const emptyStrat: StrategistResult = { ...strategist, roadmap: [], daily_plan: [] };
    const emptyScout: ScoutCoachResult = { ...scoutCoach, weekly_plan: [] };
    expect(calculatePlanProgress(emptyStrat, emptyScout, {})).toEqual({
      completedCount: 0,
      totalCount: 1,
      progressPct: 0,
    });
  });
});

describe('urls helper (isSafeHttpUrl)', () => {
  it('allows http and https URLs and rejects unsafe or invalid schemes', () => {
    expect(isSafeHttpUrl('https://unstop.com')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:3000')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,hello')).toBe(false);
    expect(isSafeHttpUrl('ftp://example.com')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
  });
});

describe('http helper (parseJsonResponse & postJson)', () => {
  it('parses valid JSON responses', async () => {
    const res = new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    expect(await parseJsonResponse<{ ok: boolean }>(res, 'Fallback')).toEqual({ ok: true });
  });

  it('throws ApiClientError with server message on JSON error responses', async () => {
    const res = new Response(JSON.stringify({ error: 'Rate limit exceeded' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });

    await expect(parseJsonResponse(res, 'Fallback')).rejects.toMatchObject({
      name: 'ApiClientError',
      message: 'Rate limit exceeded',
      statusCode: 429,
    });
  });

  it('falls back cleanly when server returns HTML instead of JSON', async () => {
    const htmlErr = new Response('<!doctype html><html><body>502</body></html>', {
      status: 502,
      headers: { 'Content-Type': 'text/html' },
    });
    const htmlErrCopy = htmlErr.clone();

    await expect(parseJsonResponse(htmlErr, 'Friendly fallback')).rejects.toBeInstanceOf(
      ApiClientError
    );
    await expect(parseJsonResponse(htmlErrCopy, 'Friendly fallback')).rejects.toThrow(
      'Friendly fallback'
    );

    const htmlOk = new Response('<!doctype html><html></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });
    await expect(parseJsonResponse(htmlOk, 'Invalid payload')).rejects.toThrow('Invalid payload');
  });

  it('sends JSON POST requests via postJson', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ reply: 'Hi' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await postJson<{ reply: string }>('/api/career/chat', { message: 'Hi' }, 'Err');
    expect(result).toEqual({ reply: 'Hi' });
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/career/chat',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ message: 'Hi' }),
      })
    );
  });
});
