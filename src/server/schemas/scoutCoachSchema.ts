import { Type, type Schema } from '@google/genai';

/** Builds the structured JSON responseSchema for Agent Call B constrained to allowed catalog IDs. */
export function buildScoutCoachSchema(allowedOpportunityIds: string[]): Schema {
  return {
    type: Type.OBJECT,
    properties: {
      opportunities: {
        type: Type.ARRAY,
        description: '4 to 6 unique opportunities picked strictly by ID from the allowed list.',
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, enum: allowedOpportunityIds },
            why: {
              type: Type.STRING,
              description: 'Why this opportunity fits this student right now.',
            },
            action: {
              type: Type.STRING,
              description:
                'Concrete first step the student should take on the site (never invent dates or URLs).',
            },
          },
          required: ['id', 'why', 'action'],
        },
      },
      identity: {
        type: Type.OBJECT,
        properties: {
          headline: {
            type: Type.STRING,
            description:
              'Clean, honest headline suitable for a student profile or LinkedIn/GitHub.',
          },
          about: {
            type: Type.STRING,
            description:
              'Short 3-4 sentence About section in first person, honest to their current stage.',
          },
          resume_bullets: {
            type: Type.ARRAY,
            description:
              'Exactly 4 honest, well-written starter resume or bio bullets appropriate for their stage.',
            items: { type: Type.STRING },
          },
          portfolio_sections: {
            type: Type.ARRAY,
            description:
              '4-5 clear sections to include in their simple portfolio or GitHub profile README.',
            items: { type: Type.STRING },
          },
        },
        required: ['headline', 'about', 'resume_bullets', 'portfolio_sections'],
      },
      interview: {
        type: Type.ARRAY,
        description:
          'Exactly 5 realistic interview or admission/scholarship Q&As for their stage and chosen career.',
        items: {
          type: Type.OBJECT,
          properties: {
            q: { type: Type.STRING, description: 'Question they are likely to be asked.' },
            tip: {
              type: Type.STRING,
              description: 'Simple, practical tip on how to answer honestly and clearly.',
            },
          },
          required: ['q', 'tip'],
        },
      },
      readiness: {
        type: Type.OBJECT,
        properties: {
          score: {
            type: Type.INTEGER,
            description: 'Honest current readiness score from 0 to 100 for their chosen career.',
          },
          strengths: {
            type: Type.ARRAY,
            description: '3-4 genuine strengths they already bring.',
            items: { type: Type.STRING },
          },
          gaps: {
            type: Type.ARRAY,
            description: '3-4 clear, encouraging gaps to work on next.',
            items: { type: Type.STRING },
          },
        },
        required: ['score', 'strengths', 'gaps'],
      },
      weekly_plan: {
        type: Type.ARRAY,
        description: 'Exactly 5 focused tasks for this week.',
        items: {
          type: Type.OBJECT,
          properties: {
            task: { type: Type.STRING },
            pillar: {
              type: Type.STRING,
              description:
                'Short pillar label such as Learn, Build, Explore, Profile, or Practice.',
            },
            effort: {
              type: Type.STRING,
              description: 'Estimated effort such as "45 min" or "1.5 hrs".',
            },
          },
          required: ['task', 'pillar', 'effort'],
        },
      },
    },
    required: ['opportunities', 'identity', 'interview', 'readiness', 'weekly_plan'],
  };
}
