import { Type, type Schema } from '@google/genai';
import { RESOURCES_CATALOG } from '../../data/catalog.ts';

const RESOURCE_IDS = RESOURCES_CATALOG.map((r) => r.id);

/** Structured JSON responseSchema for Agent Call A (Profile Analyst + Career Strategist). */
export const STRATEGIST_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description:
        'Warm, clear 2-3 sentence overview of the student profile and recommended direction in simple English.',
    },
    careers: {
      type: Type.ARRAY,
      description: 'Exactly 4 well-matched career paths ordered by best fit first.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          fit: { type: Type.INTEGER, description: 'Fit score between 0 and 100.' },
          why: {
            type: Type.STRING,
            description:
              'Simple explanation linking their interests, strengths, and RIASEC answers.',
          },
          type: { type: Type.STRING, enum: ['Established', 'Emerging'] },
          entry_route: {
            type: Type.STRING,
            description: 'Practical India entry route from their current stage.',
          },
          salary_india: {
            type: Type.STRING,
            description:
              'Approximate entry-to-mid India salary range in LPA, e.g. "Approx. ₹5–10 LPA starting".',
          },
          outlook: {
            type: Type.STRING,
            description: 'Honest, clear 1-2 sentence future outlook in India.',
          },
        },
        required: ['title', 'fit', 'why', 'type', 'entry_route', 'salary_india', 'outlook'],
      },
    },
    chosen_career: {
      type: Type.STRING,
      description: 'Exact title of the top recommended career from the 4 careers.',
    },
    next_step_advice: {
      type: Type.STRING,
      description:
        'The single most important next step right now. For Class 10 or Intermediate students, give clear stream advice (e.g. MPC, BiPC, CEC, MEC, HEC, Polytechnic Diploma, or ITI) and explain why.',
    },
    roadmap: {
      type: Type.ARRAY,
      description: 'Exactly 4 sequential roadmap phases from now to career launch.',
      items: {
        type: Type.OBJECT,
        properties: {
          phase: {
            type: Type.STRING,
            description: 'Short phase title, e.g. "Phase 1: Build Strong Foundations".',
          },
          timeframe: {
            type: Type.STRING,
            description:
              'Relative timeframe without fake calendar dates, e.g. "Months 1–3" or "Class 11–12".',
          },
          goals: {
            type: Type.ARRAY,
            description: 'Exactly 3 concrete, actionable goals for this phase.',
            items: { type: Type.STRING },
          },
          milestone: {
            type: Type.STRING,
            description: 'One clear milestone that proves this phase is complete.',
          },
        },
        required: ['phase', 'timeframe', 'goals', 'milestone'],
      },
    },
    alternatives: {
      type: Type.ARRAY,
      description: 'Exactly 2 realistic backup or alternative paths.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          when: { type: Type.STRING, description: 'When to consider switching to this path.' },
        },
        required: ['title', 'when'],
      },
    },
    skills: {
      type: Type.ARRAY,
      description: '5 to 7 core skills to build for the chosen career.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          current: { type: Type.INTEGER, description: 'Estimated current level from 0 to 5.' },
          target: { type: Type.INTEGER, description: 'Target level from 1 to 5.' },
          priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
          resource_ids: {
            type: Type.ARRAY,
            description: '1 to 3 exact IDs from the provided RESOURCES list only.',
            items: { type: Type.STRING, enum: RESOURCE_IDS },
          },
        },
        required: ['name', 'current', 'target', 'priority', 'resource_ids'],
      },
    },
    daily_plan: {
      type: Type.ARRAY,
      description:
        'Exactly 7 days (Day 1 to Day 7) starter learning plan fitting their weekly hours.',
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING, description: 'e.g. "Day 1"' },
          task: {
            type: Type.STRING,
            description: 'Simple, concrete action the student can do today.',
          },
          minutes: { type: Type.INTEGER, description: 'Estimated minutes (e.g. 30, 45, 60).' },
        },
        required: ['day', 'task', 'minutes'],
      },
    },
    projects: {
      type: Type.ARRAY,
      description: 'Exactly 3 hands-on projects: one Beginner, one Intermediate, one Advanced.',
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
          description: { type: Type.STRING },
          skills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          steps: {
            type: Type.ARRAY,
            description: '4 clear build steps.',
            items: { type: Type.STRING },
          },
          showcase: {
            type: Type.STRING,
            description:
              'Practical tip on how to publish and explain this project on GitHub or a portfolio.',
          },
        },
        required: ['title', 'level', 'description', 'skills', 'steps', 'showcase'],
      },
    },
  },
  required: [
    'summary',
    'careers',
    'chosen_career',
    'next_step_advice',
    'roadmap',
    'alternatives',
    'skills',
    'daily_plan',
    'projects',
  ],
};
