import type { Server } from 'http';
import type { AddressInfo } from 'net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import type { StrategistResult } from '../src/types/career.ts';

const MOCK_STRATEGIST_RESPONSE: StrategistResult = {
  summary: 'Strong logical foundation suited for software engineering.',
  careers: [
    {
      title: 'Software Engineer',
      fit: 92,
      why: 'Matches maths, computers, and investigative curiosity.',
      type: 'Established',
      entry_route: 'MPC -> B.Tech CSE',
      salary_india: 'Approx. 6-12 LPA starting',
      outlook: 'Strong demand in India.',
    },
  ],
  chosen_career: 'Software Engineer',
  next_step_advice: 'Choose MPC after Class 10.',
  roadmap: [],
  alternatives: [],
  skills: [
    {
      name: 'Python',
      current: 1,
      target: 4,
      priority: 'High',
      resource_ids: ['cs50', 'not-a-real-resource-id'],
    },
  ],
  daily_plan: [],
  projects: [],
};

const groundedMock = vi.hoisted(() => ({ fail: false }));

vi.mock('../src/server/gemini.ts', () => ({
  generateStructuredJson: vi.fn(async () => MOCK_STRATEGIST_RESPONSE),
  generateGroundedJson: vi.fn(async () => {
    if (groundedMock.fail) throw new Error('429 RESOURCE_EXHAUSTED');
    return {
    data: {
      summary: 'Two live openings found.',
      opportunities: [
        {
          title: 'Junior Coding Olympiad',
          organization: 'Example Org',
          kind: 'Competition',
          why_it_fits: 'Fits strong maths.',
          how_to_apply: 'Register through school.',
          url: 'https://invented.example/should-be-ignored',
        },
      ],
      skills: [],
    },
    groundingMetadata: {
      groundingChunks: [
        { web: { uri: 'https://www.example.org/olympiad', title: 'example.org' } },
        { web: { uri: 'javascript:alert(1)', title: 'bad' } },
      ],
    },
    };
  }),
}));

import { createApp } from '../src/server/app.ts';

describe('Express API server integration', () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    const app = await createApp({ mountFrontend: false });
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  it('returns { ok: true } and security headers from GET /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/json');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');
    expect(res.headers.get('x-dns-prefetch-control')).toBe('off');
    expect(res.headers.get('x-powered-by')).toBeNull();
    expect(await res.json()).toEqual({ ok: true });
  });

  it('returns 400 JSON when POST /api/career/strategist receives an invalid body', async () => {
    const res = await fetch(`${baseUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: { name: '', stage: 'invalid_stage' } }),
    });

    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toContain('application/json');
    const data = (await res.json()) as { error: string };
    expect(typeof data.error).toBe('string');
    expect(data.error.length).toBeGreaterThan(0);
  });

  it('returns sanitized 200 JSON from POST /api/career/strategist with mocked Gemini', async () => {
    const res = await fetch(`${baseUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/json');
    const data = (await res.json()) as StrategistResult;
    expect(data.chosen_career).toBe('Software Engineer');
    expect(data.skills[0].resource_ids).toEqual(['cs50']);
  });

  it('returns 404 JSON (never HTML) for unknown /api routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type')).toContain('application/json');
    const raw = await res.text();
    expect(raw.toLowerCase()).not.toContain('<!doctype');
    expect(JSON.parse(raw)).toEqual({ error: 'API endpoint not found.' });
  });

  it('returns 400 JSON when malformed JSON is posted to an API route', async () => {
    const res = await fetch(`${baseUrl}/api/career/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });

    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toContain('application/json');
    const data = (await res.json()) as { error: string };
    expect(data.error).toContain('Invalid API request');
  });

  it('omits CSP and X-Frame-Options in non-production mode for iframe preview', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.headers.get('content-security-policy')).toBeNull();
    expect(res.headers.get('x-frame-options')).toBeNull();
  });
});

describe('Express production security headers and trust-proxy rate limiting', () => {
  let prodServer: Server;
  let prodUrl: string;

  beforeAll(async () => {
    const app = await createApp({
      mountFrontend: false,
      isProduction: true,
      rateLimitMaxRequests: 2,
    });
    await new Promise<void>((resolve) => {
      prodServer = app.listen(0, '127.0.0.1', () => {
        const address = prodServer.address() as AddressInfo;
        prodUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      prodServer.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  it('sets strict production CSP (no unsafe-eval), HSTS, X-Frame-Options, and COOP', async () => {
    const res = await fetch(`${prodUrl}/api/health`);
    expect(res.status).toBe(200);
    const csp = res.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-eval');
    expect(res.headers.get('strict-transport-security')).toContain('max-age=31536000');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(res.headers.get('x-powered-by')).toBeNull();
  });

  it('enforces per-IP rate limiting using X-Forwarded-For with trust proxy enabled', async () => {
    const postPayload = () =>
      JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE });

    const r1 = await fetch(`${prodUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
      body: postPayload(),
    });
    expect(r1.status).toBe(200);

    const r2 = await fetch(`${prodUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
      body: postPayload(),
    });
    expect(r2.status).toBe(200);

    const r3Blocked = await fetch(`${prodUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
      body: postPayload(),
    });
    expect(r3Blocked.status).toBe(429);
    expect(Number(r3Blocked.headers.get('retry-after'))).toBeGreaterThan(0);

    // Different client IP via X-Forwarded-For is unaffected
    const rOtherIp = await fetch(`${prodUrl}/api/career/strategist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.42' },
      body: postPayload(),
    });
    expect(rOtherIp.status).toBe(200);
  });
});

describe('Live search endpoint', () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    const app = await createApp({ mountFrontend: false });
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns grounded sources from search metadata and never model-written URLs', async () => {
    const res = await fetch(`${baseUrl}/api/career/live`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile: SAMPLE_STUDENT_PROFILE,
        career: 'Software Engineer',
        mode: 'opportunities',
      }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.sources).toEqual([{ title: 'example.org', url: 'https://www.example.org/olympiad' }]);
    expect(body.opportunities[0]).not.toHaveProperty('url');
    expect(body.skills).toEqual([]);
    expect(body.grounded).toBe(true);
  });

  it('falls back to labelled suggestions with no sources when search grounding fails', async () => {
    groundedMock.fail = true;
    try {
      const res = await fetch(`${baseUrl}/api/career/live`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE, career: 'Software Engineer', mode: 'skills' }),
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.grounded).toBe(false);
      expect(body.sources).toEqual([]);
    } finally {
      groundedMock.fail = false;
    }
  });

  it('explains the plan for parents in the chosen language', async () => {
    const res = await fetch(`${baseUrl}/api/career/parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE, strategist: MOCK_STRATEGIST_RESPONSE, language: 'te' }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.language).toBe('te');
    expect(Array.isArray(body.next_steps)).toBe(true);
  });

  it('rejects an unsupported parent language with 400 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/career/parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE, strategist: MOCK_STRATEGIST_RESPONSE, language: 'fr' }),
    });
    expect(res.status).toBe(400);
  });

  it('rejects an unknown search mode with 400 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/career/live`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: SAMPLE_STUDENT_PROFILE, career: 'X', mode: 'scrape' }),
    });
    expect(res.status).toBe(400);
  });
});
