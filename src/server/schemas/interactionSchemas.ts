import { Type, type Schema } from '@google/genai';

/** Structured JSON responseSchema for Tab 7 opportunity matching. */
export const MATCH_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    match_score: { type: Type.INTEGER, description: 'Honest match percentage from 0 to 100.' },
    verdict: {
      type: Type.STRING,
      description:
        'Short honest verdict in 1-2 sentences (e.g. Good stretch opportunity / Strong match / Build basics first).',
    },
    matched_skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    missing_skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    tailored_bullets: {
      type: Type.ARRAY,
      description:
        'Exactly 4 honest resume or application bullets tailored to this opportunity without fabricating fake experience.',
      items: { type: Type.STRING },
    },
    cover_note: {
      type: Type.STRING,
      description:
        'Short, authentic 4-5 sentence cover note or message the student can adapt and send.',
    },
    prep_plan: {
      type: Type.ARRAY,
      description: '4 clear preparation steps before applying or interviewing.',
      items: { type: Type.STRING },
    },
  },
  required: [
    'match_score',
    'verdict',
    'matched_skills',
    'missing_skills',
    'tailored_bullets',
    'cover_note',
    'prep_plan',
  ],
};

/** Structured JSON responseSchema for Tab 8 contextual chat & mock interview responses. */
export const CHAT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Clear, encouraging, honest response in simple English tailored to the student profile and Career OS plan. Never invent URLs or dates.',
    },
    follow_ups: {
      type: Type.ARRAY,
      description: '2 to 3 short, helpful follow-up questions the student can click next.',
      items: { type: Type.STRING },
    },
  },
  required: ['reply', 'follow_ups'],
};
