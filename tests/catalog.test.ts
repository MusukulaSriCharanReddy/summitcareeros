import { describe, expect, it } from 'vitest';
import {
  OPPORTUNITIES_BY_ID,
  OPPORTUNITIES_CATALOG,
  RESOURCES_BY_ID,
  RESOURCES_CATALOG,
} from '../src/data/catalog.ts';
import { sanitizeScoutCoachOutput, sanitizeStrategistOutput } from '../src/server/aiHelpers.ts';
import type { ScoutCoachResult, StrategistResult } from '../src/types/career.ts';

describe('Catalog integrity and ID validation', () => {
  it('ensures every catalog opportunity and resource uses a verified https URL and unique ID', () => {
    expect(OPPORTUNITIES_CATALOG.length).toBe(26);
    expect(RESOURCES_CATALOG.length).toBe(20);

    const oppIds = new Set(OPPORTUNITIES_CATALOG.map((o) => o.id));
    expect(oppIds.size).toBe(OPPORTUNITIES_CATALOG.length);
    for (const item of OPPORTUNITIES_CATALOG) {
      expect(item.url.startsWith('https://')).toBe(true);
      expect(OPPORTUNITIES_BY_ID[item.id]?.url).toBe(item.url);
    }

    const resIds = new Set(RESOURCES_CATALOG.map((r) => r.id));
    expect(resIds.size).toBe(RESOURCES_CATALOG.length);
    for (const item of RESOURCES_CATALOG) {
      expect(item.url.startsWith('https://')).toBe(true);
      expect(RESOURCES_BY_ID[item.id]?.url).toBe(item.url);
    }
  });

  it('keeps only known resource IDs, drops invented IDs, deduplicates, and clamps scores', () => {
    const mockRaw: StrategistResult = {
      summary: 'Summary',
      careers: [
        {
          title: 'Software Engineer',
          fit: 135,
          why: 'Strong match',
          type: 'Established',
          entry_route: 'MPC -> B.Tech',
          salary_india: 'Approx. 5-10 LPA',
          outlook: 'Strong',
        },
        {
          title: 'Data Scientist',
          fit: -10,
          why: 'Good match',
          type: 'Emerging',
          entry_route: 'MPC -> B.Sc/B.Tech',
          salary_india: 'Approx. 6-12 LPA',
          outlook: 'Growing',
        },
      ],
      chosen_career: 'Software Engineer',
      next_step_advice: 'Choose MPC',
      roadmap: [],
      alternatives: [],
      skills: [
        {
          name: 'Python',
          current: -2,
          target: 9,
          priority: 'High',
          resource_ids: ['cs50', 'fake-site-123', 'fcc', 'cs50', 'https://evil.example'],
        },
      ],
      daily_plan: [],
      projects: [],
    };

    const cleaned = sanitizeStrategistOutput(mockRaw);
    expect(cleaned.careers[0].fit).toBe(100);
    expect(cleaned.careers[1].fit).toBe(0);
    expect(cleaned.skills[0].current).toBe(0);
    expect(cleaned.skills[0].target).toBe(5);
    expect(cleaned.skills[0].resource_ids).toEqual(['cs50', 'fcc']);
  });

  it('keeps only known unique opportunity IDs and drops unknown or duplicate IDs', () => {
    const mockRaw: ScoutCoachResult = {
      opportunities: [
        { id: 'unstop', why: 'Good for school quizzes', action: 'Sign up' },
        { id: 'invented-hackathon', why: 'Fake', action: 'Ignore' },
        { id: 'aim', why: 'School innovation', action: 'Explore' },
        { id: 'unstop', why: 'Duplicate', action: 'Duplicate' },
        { id: 'nsp', why: 'Scholarships', action: 'Check eligibility' },
      ],
      identity: {
        headline: 'Class 10 Student',
        about: 'Curious learner',
        resume_bullets: ['Bullet 1'],
        portfolio_sections: ['Projects'],
      },
      interview: [],
      readiness: {
        score: 145,
        strengths: ['Maths'],
        gaps: ['Coding basics'],
      },
      weekly_plan: [],
    };

    const cleaned = sanitizeScoutCoachOutput(mockRaw);
    expect(cleaned.opportunities.map((o) => o.id)).toEqual(['unstop', 'aim', 'nsp']);
    expect(cleaned.readiness.score).toBe(100);
  });
});
