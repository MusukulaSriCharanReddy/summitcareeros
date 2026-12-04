import { formatMarksCompact, hasAnyAcademicMarks } from '../lib/marks.ts';
import type { ParentLanguage, StrategistResult, UserProfile } from '../types/career.ts';
import { formatProfilePrompt } from './prompts.ts';
import { sanitizePromptText } from './sanitize.ts';

const MAX_TITLE = 120;

function careerList(strategist: StrategistResult): string {
  return (strategist.careers || [])
    .slice(0, 4)
    .map(
      (c, i) =>
        `${i + 1}. ${sanitizePromptText(c.title, MAX_TITLE)} (fit ${Math.round(Number(c.fit) || 0)}%)`
    )
    .join('\n');
}

/** Builds the prompt for the Career Analyst call (top-2 comparison, growth path, mistakes). */
export function buildInsightsPrompt(profile: UserProfile, strategist: StrategistResult): string {
  const marksLine = hasAnyAcademicMarks(profile.marks)
    ? `Subject marks provided: ${sanitizePromptText(formatMarksCompact(profile.marks), 300)}. Cite them in why_it_fits.`
    : 'No subject marks were provided. Do not invent any marks.';

  return `${formatProfilePrompt(profile)}

CAREERS ALREADY RECOMMENDED (best first):
${careerList(strategist)}

TASK:
Act as Career Analyst.
1. comparison: compare the TWO best-fit careers above, side by side, honestly. ${marksLine}
2. recommendation: 2-3 sentences on which suits this student better today and why; end with "You and your family decide."
3. growth_path: a realistic Year 1 to Year 5 path for the top career, starting from the student's current stage (for a Class 10 student, Year 1 is Class 11). Salaries are approximate LPA, or "Not earning yet (studying)".
4. mistakes: 5 common mistakes students on this path make (for example choosing a stream only from peer pressure, weak fundamentals, no projects or internships, ignoring deadlines). These are general patterns, not stories about real people. Never invent statistics or percentages.
Simple English, India context, no URLs, no calendar dates.`;
}

/** Builds the Google Search grounded prompt for live openings or rising skills. */
export function buildLiveSearchPrompt(
  profile: UserProfile,
  career: string,
  mode: 'opportunities' | 'skills'
): string {
  const safeCareer = sanitizePromptText(career, MAX_TITLE) || 'their chosen career';
  const safeLocation = sanitizePromptText(profile.location, MAX_TITLE) || 'India';
  const task =
    mode === 'opportunities'
      ? `Use Google Search to find up to 6 CURRENT, real openings that fit a student at stage "${profile.stage}" aiming for "${safeCareer}" in or near ${safeLocation}, India: internships, entry-level jobs, scholarships, olympiads or hackathons that are open now or recurring this year. For each give title, organization, kind (Internship / Job / Scholarship / Competition / Programme), why_it_fits (one sentence) and how_to_apply (one sentence, no URL).`
      : `Use Google Search to find up to 5 skills or tools that are currently rising in demand in India for "${safeCareer}". For each give skill, why_now (one sentence grounded in what you found) and first_step (one concrete free action a student can take this week, no URL).`;

  return `${task}
Only include items you actually found in search results. Never invent organizations, URLs or dates.
Reply with ONLY a JSON object, no markdown, in exactly this shape:
{"summary": "one sentence", "opportunities": [{"title": "", "organization": "", "kind": "", "why_it_fits": "", "how_to_apply": ""}], "skills": [{"skill": "", "why_now": "", "first_step": ""}]}
Use an empty array for the list you were not asked for.`;
}

/** Fallback prompt when live search is unavailable: well-known, long-running items only. */
export function buildLiveFallbackPrompt(
  profile: UserProfile,
  career: string,
  mode: 'opportunities' | 'skills'
): string {
  const safeCareer = sanitizePromptText(career, MAX_TITLE) || 'their chosen career';
  const safeLocation = sanitizePromptText(profile.location, MAX_TITLE) || 'India';
  const task =
    mode === 'opportunities'
      ? `Live web search is unavailable. From general knowledge, list up to 6 well-known, long-running programmes, internships, scholarships, olympiads or hackathons in India that usually suit a student at stage "${profile.stage}" aiming for "${safeCareer}" near ${safeLocation}. For each give title, organization, kind (Internship / Job / Scholarship / Competition / Programme), why_it_fits (one sentence) and how_to_apply (one sentence, no URL). Do not claim anything is open right now.`
      : `Live web search is unavailable. From general knowledge, list up to 5 skills or tools that are in strong demand in India for "${safeCareer}". For each give skill, why_now (one sentence) and first_step (one concrete free action a student can take this week, no URL).`;
  return `${task}
Only include organizations and programmes you are confident still run in 2026; leave out any that were discontinued or merged (for example KVPY ended in 2022). Never invent URLs, dates, deadlines or statistics.
Use an empty array for the list you were not asked for.`;
}

const PARENT_LANGUAGE_RULES: Record<ParentLanguage, string> = {
  en: 'Write in very simple Indian English.',
  te: 'Write everything in Telugu, in Telugu script (తెలుగు). Use everyday spoken Telugu that a village parent uses, not bookish words. Keep course and job names in English inside brackets after the Telugu explanation, for example "ఇంజినీరింగ్ డిగ్రీ (B.Tech)".',
  hi: 'Write everything in Hindi, in Devanagari script (हिन्दी). Use everyday spoken Hindi that a village parent uses, not bookish words. Keep course and job names in English inside brackets after the Hindi explanation, for example "इंजीनियरिंग की डिग्री (B.Tech)".',
};

/** Builds the prompt that explains the plan to parents with little formal education, in their language. */
export function buildParentPrompt(
  profile: UserProfile,
  strategist: StrategistResult,
  language: ParentLanguage
): string {
  const name = sanitizePromptText(profile.name, 60) || 'the child';
  const career = sanitizePromptText(strategist.chosen_career, MAX_TITLE);
  const marks = hasAnyAcademicMarks(profile.marks)
    ? `Marks: ${sanitizePromptText(formatMarksCompact(profile.marks), 300)}.`
    : 'No marks were given. Do not invent any marks.';
  return `${formatProfilePrompt(profile)}

SUGGESTED PATH: ${career}
OTHER OPTIONS:
${careerList(strategist)}
${marks}

TASK:
Explain ${name}'s plan to the parents. They may have studied very little or not at all, and someone may read this aloud to them.
${PARENT_LANGUAGE_RULES[language]}
Rules:
- Short sentences, at most 12 words each. One idea per sentence.
- No jargon. Explain every course or exam in plain words (for example: "Inter with Maths, Physics and Chemistry").
- Use the child's own marks as the reason, in simple words.
- Be honest about how many years of study it takes. Say fees differ by college and government colleges cost less; never invent fee amounts, salaries, dates or statistics.
- Respectful and warm, never talk down to the parents.
- End the reassurance by saying the family decides together, with the child.
- No URLs.`;
}
