import type { StageId } from '../types/career.ts';

/** Verified opportunity portal record stored in Summit's fixed directory. */
export interface OpportunityCatalogItem {
  id: string;
  name: string;
  category: string;
  stages: StageId[];
  url: string;
}

/** Verified free/trusted learning resource record stored in Summit's fixed directory. */
export interface ResourceCatalogItem {
  id: string;
  title: string;
  url: string;
}

const ALL_STAGES: StageId[] = ['class10', 'inter', 'college', 'graduate', 'professional'];

/** Fixed directory of 26 verified Indian and global opportunity portals. */
export const OPPORTUNITIES_CATALOG: OpportunityCatalogItem[] = [
  {
    id: 'sih',
    name: 'Smart India Hackathon',
    category: 'Hackathon',
    stages: ['college'],
    url: 'https://sih.gov.in',
  },
  {
    id: 'unstop',
    name: 'Unstop (hackathons, quizzes, internships)',
    category: 'Hackathon',
    stages: ['class10', 'inter', 'college', 'graduate'],
    url: 'https://unstop.com',
  },
  {
    id: 'devfolio',
    name: 'Devfolio Hackathons',
    category: 'Hackathon',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://devfolio.co/hackathons',
  },
  {
    id: 'hack2skill',
    name: 'Hack2skill Hackathons',
    category: 'Hackathon',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://hack2skill.com',
  },
  {
    id: 'mlh',
    name: 'Major League Hacking',
    category: 'Hackathon',
    stages: ['inter', 'college', 'graduate'],
    url: 'https://mlh.io',
  },
  {
    id: 'spaceapps',
    name: 'NASA Space Apps Challenge',
    category: 'Hackathon',
    stages: ALL_STAGES,
    url: 'https://www.spaceappschallenge.org',
  },
  {
    id: 'aim',
    name: 'Atal Innovation Mission (school programmes)',
    category: 'Competition',
    stages: ['class10', 'inter'],
    url: 'https://aim.gov.in',
  },
  {
    id: 'olympiad',
    name: 'HBCSE Science & Maths Olympiads',
    category: 'Competition',
    stages: ['class10', 'inter'],
    url: 'https://olympiads.hbcse.tifr.res.in',
  },
  {
    id: 'kaggle',
    name: 'Kaggle Competitions',
    category: 'Competition',
    stages: ALL_STAGES,
    url: 'https://www.kaggle.com/competitions',
  },
  {
    id: 'codechef',
    name: 'CodeChef Contests',
    category: 'Coding contest',
    stages: ['class10', 'inter', 'college', 'graduate'],
    url: 'https://www.codechef.com/contests',
  },
  {
    id: 'codeforces',
    name: 'Codeforces Contests',
    category: 'Coding contest',
    stages: ['inter', 'college', 'graduate'],
    url: 'https://codeforces.com/contests',
  },
  {
    id: 'leetcode',
    name: 'LeetCode Contests',
    category: 'Coding contest',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://leetcode.com/contest',
  },
  {
    id: 'gsoc',
    name: 'Google Summer of Code',
    category: 'Open source',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://summerofcode.withgoogle.com',
  },
  {
    id: 'hacktoberfest',
    name: 'Hacktoberfest',
    category: 'Open source',
    stages: ['inter', 'college', 'graduate', 'professional'],
    url: 'https://hacktoberfest.com',
  },
  {
    id: 'goodfirstissue',
    name: 'Good First Issue',
    category: 'Open source',
    stages: ['class10', 'inter', 'college', 'graduate'],
    url: 'https://goodfirstissue.dev',
  },
  {
    id: 'aicte',
    name: 'AICTE Internship Portal',
    category: 'Internship',
    stages: ['college', 'graduate'],
    url: 'https://internship.aicte-india.org',
  },
  {
    id: 'internshala',
    name: 'Internshala',
    category: 'Internship',
    stages: ['college', 'graduate'],
    url: 'https://internshala.com',
  },
  {
    id: 'apprenticeship',
    name: 'Apprenticeship India',
    category: 'Apprenticeship',
    stages: ['inter', 'graduate'],
    url: 'https://www.apprenticeshipindia.gov.in',
  },
  {
    id: 'nats',
    name: 'NATS Apprenticeship',
    category: 'Apprenticeship',
    stages: ['graduate'],
    url: 'https://nats.education.gov.in',
  },
  {
    id: 'ncs',
    name: 'National Career Service',
    category: 'Job',
    stages: ['inter', 'graduate', 'professional'],
    url: 'https://www.ncs.gov.in',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn Jobs',
    category: 'Job',
    stages: ['graduate', 'professional'],
    url: 'https://www.linkedin.com/jobs',
  },
  {
    id: 'wellfound',
    name: 'Wellfound startup jobs',
    category: 'Job',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://wellfound.com/jobs',
  },
  {
    id: 'nsp',
    name: 'National Scholarship Portal',
    category: 'Scholarship',
    stages: ['class10', 'inter', 'college', 'graduate'],
    url: 'https://scholarships.gov.in',
  },
  {
    id: 'inspire',
    name: 'INSPIRE Scholarship',
    category: 'Scholarship',
    stages: ['inter', 'college'],
    url: 'https://online-inspire.gov.in',
  },
  {
    id: 'reliance',
    name: 'Reliance Foundation Scholarships',
    category: 'Scholarship',
    stages: ['inter', 'college', 'graduate'],
    url: 'https://www.scholarships.reliancefoundation.org',
  },
  {
    id: 'gdg',
    name: 'Google Developer Groups events',
    category: 'Event',
    stages: ['college', 'graduate', 'professional'],
    url: 'https://gdg.community.dev',
  },
];

/** Fixed directory of 20 verified learning resources. */
export const RESOURCES_CATALOG: ResourceCatalogItem[] = [
  { id: 'diksha', title: 'DIKSHA school subjects', url: 'https://diksha.gov.in' },
  { id: 'ncert', title: 'NCERT Textbooks', url: 'https://ncert.nic.in/textbook.php' },
  { id: 'khan', title: 'Khan Academy', url: 'https://www.khanacademy.org' },
  { id: 'swayam', title: 'SWAYAM', url: 'https://swayam.gov.in' },
  { id: 'nptel', title: 'NPTEL', url: 'https://nptel.ac.in' },
  { id: 'cs50', title: 'CS50 Intro to CS', url: 'https://cs50.harvard.edu/x' },
  { id: 'fcc', title: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn' },
  { id: 'odin', title: 'The Odin Project', url: 'https://www.theodinproject.com' },
  { id: 'roadmapsh', title: 'roadmap.sh', url: 'https://roadmap.sh' },
  { id: 'mdn', title: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
  { id: 'ghskills', title: 'GitHub Skills', url: 'https://skills.github.com' },
  { id: 'kagglelearn', title: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
  { id: 'deeplearningai', title: 'DeepLearning.AI', url: 'https://www.deeplearning.ai' },
  { id: 'mslearn', title: 'Microsoft Learn', url: 'https://learn.microsoft.com/training' },
  {
    id: 'googlecert',
    title: 'Google Career Certificates',
    url: 'https://grow.google/certificates',
  },
  { id: 'coursera', title: 'Coursera', url: 'https://www.coursera.org' },
  { id: 'canva', title: 'Canva Design School', url: 'https://www.canva.com/designschool' },
  { id: 'varsity', title: 'Zerodha Varsity', url: 'https://zerodha.com/varsity' },
  { id: 'icai', title: 'ICAI (CA path)', url: 'https://www.icai.org' },
  { id: 'nta', title: 'NTA (JEE, NEET, CUET)', url: 'https://nta.ac.in' },
];

/** O(1) lookup map of verified opportunities keyed by catalog ID. */
export const OPPORTUNITIES_BY_ID: Record<string, OpportunityCatalogItem> = Object.fromEntries(
  OPPORTUNITIES_CATALOG.map((item) => [item.id, item])
);

/** O(1) lookup map of verified learning resources keyed by catalog ID. */
export const RESOURCES_BY_ID: Record<string, ResourceCatalogItem> = Object.fromEntries(
  RESOURCES_CATALOG.map((item) => [item.id, item])
);
