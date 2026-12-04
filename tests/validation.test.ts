import { describe, expect, it } from 'vitest';
import { SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import { createRateLimiter } from '../src/server/rateLimit.ts';
import {
  validateChatRequest,
  validateMatchRequest,
  validateScoutCoachRequest,
  validateStrategistRequest,
} from '../src/server/validation.ts';

const MOCK_STRATEGIST = {
  summary: 'Clear path',
  careers: [],
  chosen_career: 'Software Engineer',
  next_step_advice: 'Choose MPC after Class 10.',
  roadmap: [],
  alternatives: [],
  skills: [],
  daily_plan: [],
  projects: [],
};

const MOCK_SCOUT = {
  opportunities: [],
  identity: { headline: '', about: '', resume_bullets: [], portfolio_sections: [] },
  interview: [],
  readiness: { score: 40, strengths: [], gaps: [] },
  weekly_plan: [],
};

describe('Server input validation', () => {
  it('accepts a valid strategist request and trims whitespace', () => {
    const res = validateStrategistRequest({
      profile: { ...SAMPLE_STUDENT_PROFILE, name: '  Ravi  ' },
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.profile.name).toBe('Ravi');
      expect(res.value.profile.stage).toBe('class10');
    }
  });

  it('rejects missing name, invalid stage, or oversized profile fields', () => {
    expect(
      validateStrategistRequest({ profile: { ...SAMPLE_STUDENT_PROFILE, name: '  ' } }).ok
    ).toBe(false);
    expect(
      validateStrategistRequest({
        profile: { ...SAMPLE_STUDENT_PROFILE, stage: 'mars_academy' },
      }).ok
    ).toBe(false);
    expect(
      validateStrategistRequest({
        profile: { ...SAMPLE_STUDENT_PROFILE, details: 'x'.repeat(350) },
      }).ok
    ).toBe(false);
  });

  it('validates scout-coach requests', () => {
    expect(
      validateScoutCoachRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
      }).ok
    ).toBe(true);

    expect(
      validateScoutCoachRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: { chosen_career: '' },
      }).ok
    ).toBe(false);
  });

  it('validates match requests and enforces opportunityText size limits', () => {
    expect(
      validateMatchRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
        opportunityText: '   ',
      })
    ).toEqual({
      ok: false,
      error: 'Please paste an internship, job, or hackathon description first.',
    });

    expect(
      validateMatchRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
        opportunityText: 'a'.repeat(8500),
      }).ok
    ).toBe(false);

    expect(
      validateMatchRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
        opportunityText: 'Python beginner challenge for Class 10 students',
      }).ok
    ).toBe(true);
  });

  it('validates chat requests including mode normalization and message/history bounds', () => {
    const okChat = validateChatRequest({
      profile: SAMPLE_STUDENT_PROFILE,
      strategist: MOCK_STRATEGIST,
      scoutCoach: MOCK_SCOUT,
      history: [{ role: 'user', content: 'Hi' }],
      message: 'Which hackathon should I try first?',
      mode: 'mock_interview',
    });
    expect(okChat.ok).toBe(true);
    if (okChat.ok) {
      expect(okChat.value.mode).toBe('mock_interview');
      expect(okChat.value.history).toHaveLength(1);
    }

    expect(
      validateChatRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
        scoutCoach: MOCK_SCOUT,
        message: 'x'.repeat(2500),
      }).ok
    ).toBe(false);

    expect(
      validateChatRequest({
        profile: SAMPLE_STUDENT_PROFILE,
        strategist: MOCK_STRATEGIST,
        scoutCoach: MOCK_SCOUT,
        history: Array.from({ length: 65 }, () => ({ role: 'user', content: 'hi' })),
        message: 'Hello',
      }).ok
    ).toBe(false);
  });
});

describe('Per-IP rate limiter', () => {
  it('blocks requests once the per-window limit is reached and resets after window expires', () => {
    let clock = 10_000;
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 2,
      now: () => clock,
    });

    expect(limiter.check('1.2.3.4').allowed).toBe(true);
    expect(limiter.check('1.2.3.4').allowed).toBe(true);
    const blocked = limiter.check('1.2.3.4');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);

    // Different IP is unaffected
    expect(limiter.check('5.6.7.8').allowed).toBe(true);

    // Advance clock past window
    clock += 61_000;
    expect(limiter.check('1.2.3.4').allowed).toBe(true);
  });
});
