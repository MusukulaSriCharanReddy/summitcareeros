import type {
  ApplicationStatus,
  DashboardTab,
  PipelineAgent,
  RiasecAnswer,
} from '../types/career.ts';

/** Client-side API endpoint paths matching the Express server routes. */
export const CLIENT_API_ROUTES = {
  strategist: '/api/career/strategist',
  scoutCoach: '/api/career/scout-coach',
  match: '/api/career/match',
  chat: '/api/career/chat',
  insights: '/api/career/insights',
  live: '/api/career/live',
  parent: '/api/career/parent',
} as const;

/** Duration (ms) that "Copied" feedback stays visible after clicking CopyButton. */
export const COPY_FEEDBACK_DURATION_MS = 1800;

/** Progressive visual step timings (ms) while the 5-agent pipeline runs. */
export const PIPELINE_STEP_DELAYS_MS = {
  analystDone: 700,
  scoutDone: 1500,
  coachDone: 3200,
  completeTransition: 450,
} as const;

/** Maximum proficiency rating on the skill map scale. */
export const SKILL_MAX_LEVEL = 5;

/** Threshold (days) below which upcoming deadlines show an amber warning tone. */
export const DEADLINE_SOON_DAYS = 7;

/** Ordered status choices for the application tracker. */
export const APPLICATION_STATUS_OPTIONS: readonly ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Interview',
  'Selected',
  'Rejected',
];

/** Ordered answer choices for the Quick Interest Check (RIASEC). */
export const RIASEC_ANSWERS: readonly RiasecAnswer[] = ['No', 'Somewhat', 'Love it'];

/** Visual bar percentage mapping for each RIASEC answer. */
export const RIASEC_SCORE_MAP: Record<RiasecAnswer, number> = {
  No: 20,
  Somewhat: 60,
  'Love it': 100,
};

/** One-click starter prompts shown above the AI Career Agent chat. */
export const QUICK_PROMPTS: readonly string[] = [
  'What should I focus on this week?',
  'Which hackathon should I try first?',
  'Explain my stream choice simply',
  'How do I explain this plan to my parents?',
];

/** Ordered navigation metadata for the 8 Career OS dashboard tabs. */
export const DASHBOARD_TABS: readonly { id: DashboardTab; num: string; label: string }[] = [
  { id: 'discover', num: '1', label: 'Discover' },
  { id: 'roadmap', num: '2', label: 'Roadmap' },
  { id: 'learn', num: '3', label: 'Learn & Upskill' },
  { id: 'build', num: '4', label: 'Build & Showcase' },
  { id: 'opportunities', num: '5', label: 'Opportunities' },
  { id: 'identity', num: '6', label: 'Professional Identity' },
  { id: 'jobs', num: '7', label: 'Internships & Jobs' },
  { id: 'agent', num: '8', label: 'AI Career Agent' },
];

/** Initial state definitions for the 5 specialist agents shown during generation. */
export const INITIAL_PIPELINE_AGENTS: readonly PipelineAgent[] = [
  {
    id: 'analyst',
    name: 'Profile Analyst',
    role: 'Reviewing your stage, strengths, and interest check',
    status: 'waiting',
  },
  {
    id: 'strategist',
    name: 'Career Strategist',
    role: 'Mapping careers, stream advice, roadmap, skills, and projects',
    status: 'waiting',
  },
  {
    id: 'scout',
    name: 'Opportunity Scout',
    role: 'Matching verified Indian hackathons, scholarships, and portals',
    status: 'waiting',
  },
  {
    id: 'coach',
    name: 'Identity Coach',
    role: 'Drafting your headline, starter resume bullets, and interview prep',
    status: 'waiting',
  },
  {
    id: 'planner',
    name: 'Weekly Planner',
    role: 'Scoring readiness and building your 5-task weekly action plan',
    status: 'waiting',
  },
];
