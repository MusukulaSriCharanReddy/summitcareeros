import { Type, type Schema } from '@google/genai';

/** Structured fallback schema used when live Google Search grounding is unavailable. */
export const LIVE_FALLBACK_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: 'One sentence.' },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          organization: { type: Type.STRING },
          kind: { type: Type.STRING },
          why_it_fits: { type: Type.STRING },
          how_to_apply: { type: Type.STRING },
        },
        required: ['title', 'organization', 'kind', 'why_it_fits', 'how_to_apply'],
      },
    },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          why_now: { type: Type.STRING },
          first_step: { type: Type.STRING },
        },
        required: ['skill', 'why_now', 'first_step'],
      },
    },
  },
  required: ['summary', 'opportunities', 'skills'],
};
