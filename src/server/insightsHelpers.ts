import type {
  CareerComparisonSide,
  CommonMistake,
  GroundedSource,
  GrowthYear,
  InsightsResult,
  LiveOpportunity,
  ParentLanguage,
  ParentSummary,
  TrendingSkill,
} from '../types/career.ts';
import { MAX_GROUNDED_SOURCES } from './config.ts';

const MAX_TEXT = 400;
const MAX_SHORT = 140;
const MAX_LIVE_ITEMS = 6;
const MAX_SKILL_ITEMS = 5;

function text(value: unknown, max = MAX_TEXT): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function clampFit(value: unknown): number {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

/** Validates and bounds Career Analyst output: 2 comparison sides, 5 growth years, 5 mistakes. */
export function sanitizeInsightsOutput(parsed: Partial<InsightsResult>): InsightsResult {
  const comparison: CareerComparisonSide[] = (Array.isArray(parsed.comparison) ? parsed.comparison : [])
    .slice(0, 2)
    .map((c) => ({
      title: text(c?.title, MAX_SHORT),
      fit: clampFit(c?.fit),
      why_it_fits: text(c?.why_it_fits),
      entry_route: text(c?.entry_route),
      years_to_first_job: text(c?.years_to_first_job, MAX_SHORT),
      salary_start: text(c?.salary_start, MAX_SHORT),
      salary_5yr: text(c?.salary_5yr, MAX_SHORT),
      demand_outlook: text(c?.demand_outlook),
      biggest_risk: text(c?.biggest_risk),
      choose_if: text(c?.choose_if),
    }))
    .filter((c) => c.title);

  const growth_path: GrowthYear[] = (Array.isArray(parsed.growth_path) ? parsed.growth_path : [])
    .slice(0, 5)
    .map((g, i) => ({
      year: Math.max(1, Math.min(5, Math.round(Number(g?.year) || i + 1))),
      milestone: text(g?.milestone),
      skills: (Array.isArray(g?.skills) ? g.skills : [])
        .filter((s): s is string => typeof s === 'string')
        .slice(0, 5)
        .map((s) => s.trim().slice(0, 60)),
      likely_role: text(g?.likely_role, MAX_SHORT),
      approx_salary: text(g?.approx_salary, MAX_SHORT),
    }))
    .sort((a, b) => a.year - b.year);

  const mistakes: CommonMistake[] = (Array.isArray(parsed.mistakes) ? parsed.mistakes : [])
    .slice(0, 5)
    .map((m) => ({
      mistake: text(m?.mistake, 200),
      why_it_happens: text(m?.why_it_happens),
      how_to_avoid: text(m?.how_to_avoid),
    }))
    .filter((m) => m.mistake);

  return {
    comparison,
    recommendation: text(parsed.recommendation, 800),
    growth_path,
    mistakes,
  };
}

/** Accepts only http(s) URLs; returns undefined for anything else. */
export function safeHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

interface GroundingChunkLike {
  web?: { uri?: unknown; title?: unknown };
}

/**
 * Extracts unique source links from Gemini groundingMetadata. These URLs come from Google
 * Search results returned by the API, never from model-written text.
 */
export function extractGroundingSources(metadata: unknown): GroundedSource[] {
  const chunks =
    metadata && typeof metadata === 'object' && 'groundingChunks' in metadata
      ? (metadata as { groundingChunks?: unknown }).groundingChunks
      : undefined;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const out: GroundedSource[] = [];
  for (const chunk of chunks as GroundingChunkLike[]) {
    const url = safeHttpUrl(chunk?.web?.uri);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push({ title: text(chunk?.web?.title, MAX_SHORT) || new URL(url).hostname, url });
    if (out.length >= MAX_GROUNDED_SOURCES) break;
  }
  return out;
}

/** Bounds live-search model output; any URL-like text the model writes is ignored. */
export function sanitizeLiveOutput(parsed: {
  summary?: unknown;
  opportunities?: unknown;
  skills?: unknown;
}): { summary: string; opportunities: LiveOpportunity[]; skills: TrendingSkill[] } {
  const opps = Array.isArray(parsed.opportunities) ? parsed.opportunities : [];
  const skills = Array.isArray(parsed.skills) ? parsed.skills : [];
  return {
    summary: text(parsed.summary),
    opportunities: opps
      .slice(0, MAX_LIVE_ITEMS)
      .map((o: Partial<LiveOpportunity>) => ({
        title: text(o?.title, MAX_SHORT),
        organization: text(o?.organization, MAX_SHORT),
        kind: text(o?.kind, 40),
        why_it_fits: text(o?.why_it_fits),
        how_to_apply: text(o?.how_to_apply),
      }))
      .filter((o) => o.title),
    skills: skills
      .slice(0, MAX_SKILL_ITEMS)
      .map((s: Partial<TrendingSkill>) => ({
        skill: text(s?.skill, MAX_SHORT),
        why_now: text(s?.why_now),
        first_step: text(s?.first_step),
      }))
      .filter((s) => s.skill),
  };
}

const PARENT_TEXT_MAX = 700;

function cleanText(value: unknown, max = PARENT_TEXT_MAX): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanList(value: unknown, maxItems: number): string[] {
  return Array.isArray(value)
    ? value.map((v) => cleanText(v, 300)).filter((v) => v.length > 0).slice(0, maxItems)
    : [];
}

/** Bounds and cleans the parent explanation returned by the model. */
export function sanitizeParentOutput(parsed: unknown, language: ParentLanguage): ParentSummary {
  const obj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  return {
    language,
    headline: cleanText(obj.headline, 200),
    what_we_found: cleanText(obj.what_we_found),
    why_this_path: cleanText(obj.why_this_path),
    next_steps: cleanList(obj.next_steps, 4),
    time_and_money: cleanText(obj.time_and_money),
    reassurance: cleanText(obj.reassurance),
    questions_to_ask: cleanList(obj.questions_to_ask, 4),
  };
}
