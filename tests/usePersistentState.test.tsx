// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import { usePersistentState } from '../src/hooks/usePersistentState.ts';
import type { CareerPlan } from '../src/types/career.ts';

const MOCK_PLAN: CareerPlan = {
  strategist: {
    summary: 'Summary',
    careers: [],
    chosen_career: 'Software Engineer',
    next_step_advice: 'Take MPC after Class 10.',
    roadmap: [],
    alternatives: [],
    skills: [],
    daily_plan: [],
    projects: [],
  },
  scoutCoach: {
    opportunities: [],
    identity: { headline: '', about: '', resume_bullets: [], portfolio_sections: [] },
    interview: [],
    readiness: { score: 45, strengths: [], gaps: [] },
    weekly_plan: [],
  },
  generatedAt: '2026-12-03T00:00:00.000Z',
};

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('usePersistentState hook', () => {
  it('initializes with default values when localStorage is empty', () => {
    const { result } = renderHook(() => usePersistentState());

    expect(result.current.hasInitialPlan).toBe(false);
    expect(result.current.profile).toEqual(DEFAULT_PROFILE);
    expect(result.current.plan).toBeNull();
    expect(result.current.checks).toEqual({});
    expect(result.current.tracker).toEqual([]);
    expect(result.current.chat).toEqual([]);
    expect(result.current.activeTab).toBe('discover');
  });

  it('persists profile, plan, checks, tracker, chat, and active tab across reloads', () => {
    const { result, unmount } = renderHook(() => usePersistentState());

    act(() => {
      result.current.updateProfile(SAMPLE_STUDENT_PROFILE);
      result.current.applyGeneratedPlan(SAMPLE_STUDENT_PROFILE, MOCK_PLAN);
      result.current.selectTab('jobs');
      result.current.toggleCheck('roadmap-0-0');
      result.current.trackOpportunity('unstop', 'Unstop', 'https://unstop.com');
      // Duplicate track call for the same opportunityId should be ignored
      result.current.trackOpportunity('unstop', 'Unstop', 'https://unstop.com');
      result.current.addTrackerItem({
        name: 'Smart India Hackathon',
        deadline: '2026-12-25',
        status: 'Saved',
      });
      result.current.updateChat([
        {
          id: 'm1',
          role: 'user',
          content: 'Which hackathon should I try first?',
          timestamp: '2026-12-03T00:00:00.000Z',
        },
      ]);
    });

    expect(result.current.tracker).toHaveLength(2);
    const sihId = result.current.tracker[1].id;

    act(() => {
      result.current.updateTrackerItem(sihId, { status: 'Applied' });
    });
    expect(result.current.tracker[1].status).toBe('Applied');

    act(() => {
      result.current.deleteTrackerItem(result.current.tracker[0].id);
    });
    expect(result.current.tracker).toHaveLength(1);
    expect(result.current.tracker[0].name).toBe('Smart India Hackathon');

    unmount();

    // Fresh hook instance hydrates directly from localStorage
    const { result: reloaded } = renderHook(() => usePersistentState());
    expect(reloaded.current.hasInitialPlan).toBe(true);
    expect(reloaded.current.profile.name).toBe('Ravi');
    expect(reloaded.current.plan?.strategist.chosen_career).toBe('Software Engineer');
    expect(reloaded.current.checks['roadmap-0-0']).toBe(true);
    expect(reloaded.current.activeTab).toBe('jobs');
    expect(reloaded.current.tracker).toHaveLength(1);
    expect(reloaded.current.chat).toHaveLength(1);

    // Toggling off and resetting clears everything cleanly
    act(() => {
      reloaded.current.toggleCheck('roadmap-0-0');
    });
    expect(reloaded.current.checks['roadmap-0-0']).toBe(false);

    act(() => {
      reloaded.current.resetAllState();
    });
    expect(reloaded.current.plan).toBeNull();
    expect(reloaded.current.profile).toEqual(DEFAULT_PROFILE);
    expect(reloaded.current.tracker).toEqual([]);
    expect(reloaded.current.activeTab).toBe('discover');
  });
});
