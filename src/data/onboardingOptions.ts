import type { RiasecKey, StageId, UserProfile } from '../types/career.ts';

/** Option descriptor for an Indian education or early-career stage. */
export interface StageOption {
  id: StageId;
  label: string;
  detailsPlaceholder: string;
}

/** Single Holland Code (RIASEC) interest-check item. */
export interface RiasecItem {
  key: RiasecKey;
  code: string;
  label: string;
  statement: string;
}

/** Supported education and career stages shown in onboarding. */
export const STAGES: StageOption[] = [
  {
    id: 'class10',
    label: 'Class 10',
    detailsPlaceholder: 'e.g., SSC 82%, CBSE, ICSE',
  },
  {
    id: 'inter',
    label: 'Intermediate (11–12)',
    detailsPlaceholder: 'e.g., MPC 11th, BiPC 12th, Commerce, Diploma',
  },
  {
    id: 'college',
    label: 'College UG',
    detailsPlaceholder: 'e.g., B.Tech CSE 2nd year, B.Com, B.Sc Physics',
  },
  {
    id: 'graduate',
    label: 'Graduate looking for first job',
    detailsPlaceholder: 'e.g., B.Tech ECE 2026, BBA, B.Sc Computer Science',
  },
  {
    id: 'professional',
    label: 'Working professional',
    detailsPlaceholder: 'e.g., 2 yrs IT support, Operations analyst',
  },
];

/** Multi-select interest areas displayed in Screen 1 onboarding. */
export const INTEREST_OPTIONS: string[] = [
  'Technology & Coding',
  'Science & Research',
  'Medicine & Health',
  'Business & Finance',
  'Design & Arts',
  'Law & Government',
  'Teaching',
  'Media & Writing',
  'Sports & Fitness',
  'Environment & Nature',
  'Defence & Aviation',
  'Social Work',
];

/** Multi-select natural strength chips displayed in Screen 1 onboarding. */
export const STRENGTH_OPTIONS: string[] = [
  'Logical thinking',
  'Creativity',
  'Communication',
  'Patience',
  'Leadership',
  'Memory',
  'Teamwork',
  'Curiosity',
  'Hands-on work',
];

/** Weekly time-commitment options in hours. */
export const HOURS_OPTIONS: string[] = ['3', '5', '10', '15', '20+'];

/** Six-item Quick Interest Check statements mapped to RIASEC dimensions. */
export const RIASEC_ITEMS: RiasecItem[] = [
  {
    key: 'realistic',
    code: 'R',
    label: 'Realistic',
    statement: 'Building or fixing things',
  },
  {
    key: 'investigative',
    code: 'I',
    label: 'Investigative',
    statement: 'Solving puzzles, how things work',
  },
  {
    key: 'artistic',
    code: 'A',
    label: 'Artistic',
    statement: 'Drawing, designing, writing, music',
  },
  {
    key: 'social',
    code: 'S',
    label: 'Social',
    statement: 'Helping, teaching people',
  },
  {
    key: 'enterprising',
    code: 'E',
    label: 'Enterprising',
    statement: 'Leading, convincing, starting things',
  },
  {
    key: 'conventional',
    code: 'C',
    label: 'Conventional',
    statement: 'Organising data and plans',
  },
];

/** Demo student profile prefilled by the "Try the Class 10 sample student" button. */
export const SAMPLE_STUDENT_PROFILE: UserProfile = {
  name: 'Ravi',
  stage: 'class10',
  details: 'SSC 82%',
  location: 'Hyderabad, Telangana',
  interests: ['Technology & Coding', 'Science & Research'],
  strengths: ['Logical thinking', 'Curiosity'],
  subjectsHobbies: 'Maths, computers, mobile games',
  existingSkills: 'No skills yet',
  dreamGoal: '',
  hoursPerWeek: '10',
  riasec: {
    realistic: 'Somewhat',
    investigative: 'Love it',
    artistic: 'Somewhat',
    social: 'Somewhat',
    enterprising: 'No',
    conventional: 'Somewhat',
  },
  marks: {
    subjects: [
      { subject: 'Maths', score: 92 },
      { subject: 'Physical Science', score: 88 },
      { subject: 'Biological Science', score: 70 },
      { subject: 'Social Studies', score: 80 },
      { subject: 'English', score: 85 },
      { subject: 'Telugu', score: 78 },
    ],
  },
};

/** Empty initial student profile used when starting onboarding from scratch. */
export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  stage: 'class10',
  details: '',
  location: '',
  interests: [],
  strengths: [],
  subjectsHobbies: '',
  existingSkills: '',
  dreamGoal: '',
  hoursPerWeek: '10',
  riasec: {
    realistic: 'Somewhat',
    investigative: 'Somewhat',
    artistic: 'Somewhat',
    social: 'Somewhat',
    enterprising: 'Somewhat',
    conventional: 'Somewhat',
  },
};

/** Resolves a StageId to its human-readable display label. */
export function getStageLabel(stage: StageId): string {
  return STAGES.find((s) => s.id === stage)?.label ?? stage;
}
