import { Type, type Schema } from '@google/genai';

/** Structured schema for the plain-language parent explanation. */
export const PARENT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING, description: 'One short sentence: the suggested path for the child.' },
    what_we_found: { type: Type.STRING, description: '2-3 short sentences on what the marks and interests show.' },
    why_this_path: { type: Type.STRING, description: '2-3 short sentences on why this path suits the child.' },
    next_steps: {
      type: Type.ARRAY,
      description: 'Exactly 3 simple steps the family can take in the next few months.',
      items: { type: Type.STRING },
    },
    time_and_money: {
      type: Type.STRING,
      description: 'How many years of study it takes and a general note on costs, with no invented fee numbers.',
    },
    reassurance: { type: Type.STRING, description: 'One or two warm sentences; the family decides together.' },
    questions_to_ask: {
      type: Type.ARRAY,
      description: 'Exactly 3 simple questions the parent can ask a teacher or counsellor.',
      items: { type: Type.STRING },
    },
  },
  required: ['headline', 'what_we_found', 'why_this_path', 'next_steps', 'time_and_money', 'reassurance', 'questions_to_ask'],
};
