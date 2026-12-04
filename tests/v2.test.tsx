// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DiscoverTab } from '../src/components/tabs/DiscoverTab.tsx';
import { SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import {
  buildApplicationEmail,
  buildGmailComposeUrl,
  buildLinkedInInternshipsUrl,
  buildLinkedInJobsUrl,
} from '../src/lib/links.ts';
import {
  extractGroundingSources,
  safeHttpUrl,
  sanitizeInsightsOutput,
  sanitizeLiveOutput,
} from '../src/server/insightsHelpers.ts';
import { validateLiveRequest } from '../src/server/validation.ts';
import type { InsightsResult, StrategistResult } from '../src/types/career.ts';

afterEach(() => cleanup());

const SIDE = {
  why_it_fits: 'Maths 92 and Physical Science 88.',
  entry_route: 'MPC -> B.Tech',
  years_to_first_job: 'About 6 years',
  salary_start: 'Approx. 5-10 LPA',
  salary_5yr: 'Approx. 15-25 LPA',
  demand_outlook: 'Strong',
  biggest_risk: 'Competitive entrance exams',
  choose_if: 'you enjoy building things',
};

const INSIGHTS: InsightsResult = {
  comparison: [
    { title: 'Software Engineer', fit: 95, ...SIDE },
    { title: 'Data Scientist', fit: 85, ...SIDE },
  ],
  recommendation: 'Software Engineer suits you a little better today. You and your family decide.',
  growth_path: [1, 2, 3, 4, 5].map((year) => ({
    year,
    milestone: `Milestone ${year}`,
    skills: ['Python'],
    likely_role: `Stage ${year}`,
    approx_salary: 'Not earning yet (studying)',
  })),
  mistakes: [
    { mistake: 'Choosing a stream from peer pressure', why_it_happens: 'Friends', how_to_avoid: 'Use your marks' },
  ],
};

const STRATEGIST: StrategistResult = {
  summary: 'S',
  careers: [
    {
      title: 'Software Engineer',
      fit: 95,
      why: 'w',
      type: 'Established',
      entry_route: 'r',
      salary_india: 's',
      outlook: 'o',
    },
  ],
  chosen_career: 'Software Engineer',
  next_step_advice: 'MPC',
  roadmap: [],
  alternatives: [],
  skills: [],
  daily_plan: [],
  projects: [],
};

describe('v2 link helpers', () => {
  it('builds LinkedIn job and internship search links with encoded keywords', () => {
    expect(buildLinkedInJobsUrl('Data Scientist', 'Hyderabad')).toBe(
      'https://www.linkedin.com/jobs/search/?keywords=Data+Scientist&location=Hyderabad'
    );
    expect(buildLinkedInInternshipsUrl('Data Scientist')).toContain('keywords=Data+Scientist+intern');
  });

  it('builds a Gmail compose draft that the user sends themselves', () => {
    const email = buildApplicationEmail({
      name: 'Ravi',
      role: 'Software Engineer',
      coverNote: 'Dear team,',
      bullets: ['Maths 92'],
    });
    expect(email.subject).toBe('Application: Software Engineer');
    expect(email.body).toContain('• Maths 92');
    const url = buildGmailComposeUrl(email.subject, email.body);
    expect(url.startsWith('https://mail.google.com/mail/?view=cm')).toBe(true);
    expect(url).toContain('su=Application');
  });
});

describe('v2 server helpers', () => {
  it('bounds insights to 2 comparison sides, 5 years and 5 mistakes and clamps fit', () => {
    const raw = {
      comparison: [
        { ...INSIGHTS.comparison[0], fit: 140 },
        { ...INSIGHTS.comparison[1], fit: -5 },
        { ...INSIGHTS.comparison[1], title: 'Third' },
      ],
      recommendation: 'r',
      growth_path: [...INSIGHTS.growth_path, ...INSIGHTS.growth_path],
      mistakes: Array.from({ length: 8 }, () => INSIGHTS.mistakes[0]),
    };
    const clean = sanitizeInsightsOutput(raw);
    expect(clean.comparison).toHaveLength(2);
    expect(clean.comparison[0].fit).toBe(100);
    expect(clean.comparison[1].fit).toBe(0);
    expect(clean.growth_path).toHaveLength(5);
    expect(clean.mistakes).toHaveLength(5);
  });

  it('keeps only http(s) grounding sources, deduplicated and capped', () => {
    const chunks = [
      { web: { uri: 'https://a.example/x', title: 'a' } },
      { web: { uri: 'https://a.example/x', title: 'dup' } },
      { web: { uri: 'ftp://b.example', title: 'b' } },
      { web: { uri: 'javascript:alert(1)', title: 'c' } },
      ...Array.from({ length: 12 }, (_, i) => ({ web: { uri: `https://s${i}.example/`, title: `s${i}` } })),
    ];
    const sources = extractGroundingSources({ groundingChunks: chunks });
    expect(sources[0]).toEqual({ title: 'a', url: 'https://a.example/x' });
    expect(sources.every((s) => s.url.startsWith('https://'))).toBe(true);
    expect(sources).toHaveLength(8);
    expect(extractGroundingSources(undefined)).toEqual([]);
    expect(safeHttpUrl('not a url')).toBeUndefined();
  });

  it('drops empty live items and ignores any URL the model writes', () => {
    const clean = sanitizeLiveOutput({
      summary: 's',
      opportunities: [{ title: '' }, { title: 'Olympiad', organization: 'Org', url: 'https://fake' }],
      skills: [{ skill: 'Python', why_now: 'w', first_step: 'f' }],
    });
    expect(clean.opportunities).toHaveLength(1);
    expect(clean.opportunities[0]).not.toHaveProperty('url');
    expect(clean.skills[0].skill).toBe('Python');
  });

  it('validates the live search request', () => {
    expect(validateLiveRequest({ profile: SAMPLE_STUDENT_PROFILE, career: 'SWE', mode: 'skills' }).ok).toBe(true);
    expect(validateLiveRequest({ profile: SAMPLE_STUDENT_PROFILE, career: '', mode: 'skills' }).ok).toBe(false);
    expect(validateLiveRequest({ profile: SAMPLE_STUDENT_PROFILE, career: 'SWE', mode: 'x' }).ok).toBe(false);
  });
});

describe('v2 Discover insights UI', () => {
  it('renders the top-2 comparison, 5-year growth path and mistakes', () => {
    render(<DiscoverTab profile={SAMPLE_STUDENT_PROFILE} strategist={STRATEGIST} insights={INSIGHTS} />);
    expect(screen.getByRole('heading', { name: /Compare your top 2/i })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /Software Engineer and Data Scientist/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /5-year growth path/i })).toBeInTheDocument();
    expect(screen.getByText('Estimate')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Learn from others' mistakes/i })).toBeInTheDocument();
  });

  it('still renders without insights for plans made before v2', () => {
    render(<DiscoverTab profile={SAMPLE_STUDENT_PROFILE} strategist={STRATEGIST} />);
    expect(screen.queryByRole('heading', { name: /Compare your top 2/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Recommended career paths/i })).toBeInTheDocument();
  });
});
