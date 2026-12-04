import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import {
  clearAllStoredState,
  loadStoredState,
  saveChat,
  saveChecks,
  savePlan,
  saveProfile,
  saveTab,
  saveTracker,
} from '../src/lib/storage.ts';
import type { CareerPlan } from '../src/types/career.ts';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('localStorage persistence helpers', () => {
  beforeEach(() => {
    const localStorageMock = createMemoryStorage();
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: localStorageMock,
    };
  });

  it('returns clean defaults when storage is empty', () => {
    expect(loadStoredState()).toEqual({
      profile: null,
      plan: null,
      checks: {},
      tracker: [],
      chat: [],
      tab: 'discover',
    });
  });

  it('persists and reloads profile, plan, checks, tracker, chat, and active tab', () => {
    const mockPlan: CareerPlan = {
      strategist: {
        summary: 'Test',
        careers: [],
        chosen_career: 'Software Engineer',
        next_step_advice: 'Take MPC',
        roadmap: [],
        alternatives: [],
        skills: [],
        daily_plan: [],
        projects: [],
      },
      scoutCoach: {
        opportunities: [],
        identity: { headline: 'H', about: 'A', resume_bullets: [], portfolio_sections: [] },
        interview: [],
        readiness: { score: 42, strengths: [], gaps: [] },
        weekly_plan: [],
      },
      generatedAt: '2026-12-02T00:00:00.000Z',
    };

    saveProfile(SAMPLE_STUDENT_PROFILE);
    savePlan(mockPlan);
    saveChecks({ 'roadmap-0-0': true, 'weekly-1': true });
    saveTracker([
      {
        id: 't1',
        opportunityId: 'unstop',
        name: 'Unstop',
        url: 'https://unstop.com',
        deadline: '2026-12-20',
        status: 'Saved',
      },
    ]);
    saveChat([
      {
        id: 'm1',
        role: 'user',
        content: 'What should I focus on this week?',
        timestamp: '2026-12-02T00:00:00.000Z',
      },
    ]);
    saveTab('agent');

    const loaded = loadStoredState();
    expect(loaded.profile?.name).toBe('Ravi');
    expect(loaded.plan?.strategist.chosen_career).toBe('Software Engineer');
    expect(loaded.checks['roadmap-0-0']).toBe(true);
    expect(loaded.tracker).toHaveLength(1);
    expect(loaded.chat).toHaveLength(1);
    expect(loaded.tab).toBe('agent');

    clearAllStoredState();
    expect(loadStoredState().profile).toBeNull();
    expect(loadStoredState().plan).toBeNull();
    expect(loadStoredState().tab).toBe('discover');
  });

  it('falls back safely when stored JSON is corrupted', () => {
    window.localStorage.setItem('summit_career_os_profile_v1', '{broken-json');
    window.localStorage.setItem('summit_career_os_checks_v1', 'not-valid');
    const loaded = loadStoredState();
    expect(loaded.profile).toBeNull();
    expect(loaded.checks).toEqual({});
  });
});
