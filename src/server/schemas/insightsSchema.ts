import { Type, type Schema } from '@google/genai';

const COMPARISON_SIDE: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Exact career title from the plan.' },
    fit: { type: Type.INTEGER, description: 'Fit score between 0 and 100.' },
    why_it_fits: {
      type: Type.STRING,
      description: 'One or two sentences. Must cite subject marks when they were provided.',
    },
    entry_route: { type: Type.STRING, description: 'Practical India entry route from now.' },
    years_to_first_job: { type: Type.STRING, description: 'e.g. "About 6-7 years".' },
    salary_start: { type: Type.STRING, description: 'Approximate starting salary in LPA.' },
    salary_5yr: {
      type: Type.STRING,
      description: 'Approximate salary 5 years after the first job, in LPA.',
    },
    demand_outlook: { type: Type.STRING, description: 'Honest one-sentence demand outlook.' },
    biggest_risk: { type: Type.STRING, description: 'The main risk or downside, plainly.' },
    choose_if: { type: Type.STRING, description: 'Finish the sentence "Choose this if ...".' },
  },
  required: [
    'title',
    'fit',
    'why_it_fits',
    'entry_route',
    'years_to_first_job',
    'salary_start',
    'salary_5yr',
    'demand_outlook',
    'biggest_risk',
    'choose_if',
  ],
};

/** Structured JSON responseSchema for the Career Analyst insights call. */
export const INSIGHTS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    comparison: {
      type: Type.ARRAY,
      description: 'Exactly 2 entries: the two best-fit careers, best first.',
      items: COMPARISON_SIDE,
    },
    recommendation: {
      type: Type.STRING,
      description:
        'Two or three honest sentences comparing the two options. End by reminding that the student and family decide.',
    },
    growth_path: {
      type: Type.ARRAY,
      description: 'Exactly 5 entries, Year 1 to Year 5, for the top career, starting from now.',
      items: {
        type: Type.OBJECT,
        properties: {
          year: { type: Type.INTEGER, description: '1 to 5.' },
          milestone: { type: Type.STRING },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          likely_role: {
            type: Type.STRING,
            description: 'Student stage or role that year, e.g. "Class 11 MPC student".',
          },
          approx_salary: {
            type: Type.STRING,
            description: 'Approximate earnings in LPA, or "Not earning yet (studying)".',
          },
        },
        required: ['year', 'milestone', 'skills', 'likely_role', 'approx_salary'],
      },
    },
    mistakes: {
      type: Type.ARRAY,
      description: 'Exactly 5 common mistakes students on this path make.',
      items: {
        type: Type.OBJECT,
        properties: {
          mistake: { type: Type.STRING },
          why_it_happens: { type: Type.STRING },
          how_to_avoid: { type: Type.STRING, description: 'How this plan helps avoid it.' },
        },
        required: ['mistake', 'why_it_happens', 'how_to_avoid'],
      },
    },
  },
  required: ['comparison', 'recommendation', 'growth_path', 'mistakes'],
};
