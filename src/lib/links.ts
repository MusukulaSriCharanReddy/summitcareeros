/** Maximum characters kept in a Gmail compose body URL (browsers cap URL length). */
const MAX_COMPOSE_BODY = 1800;

/** LinkedIn public job-search link for a role and location (opens LinkedIn; no data is fetched). */
export function buildLinkedInJobsUrl(keywords: string, location = 'India'): string {
  const params = new URLSearchParams({ keywords: keywords.trim(), location: location.trim() || 'India' });
  return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
}

/** LinkedIn internship search for students. */
export function buildLinkedInInternshipsUrl(career: string, location = 'India'): string {
  return buildLinkedInJobsUrl(`${career.trim()} intern`, location);
}

/** Google search link for an opportunity title + organisation. */
export function buildGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?${new URLSearchParams({ q: query.trim() }).toString()}`;
}

/** Plain-text application email built from the match result; the student reviews before sending. */
export function buildApplicationEmail(input: {
  name: string;
  role: string;
  coverNote: string;
  bullets: string[];
}): { subject: string; body: string } {
  const role = input.role.trim() || 'the opportunity';
  const subject = `Application: ${role}`;
  const bullets = input.bullets.map((b) => `• ${b.trim()}`).join('\n');
  const body = `${input.coverNote.trim()}\n\nHighlights:\n${bullets}\n\nRegards,\n${input.name.trim() || ''}`;
  return { subject, body: body.slice(0, MAX_COMPOSE_BODY) };
}

/** Gmail compose link with subject and body prefilled; nothing is sent until the user clicks Send. */
export function buildGmailComposeUrl(subject: string, body: string, to = ''): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', su: subject, body });
  if (to.trim()) params.set('to', to.trim());
  return `https://mail.google.com/mail/?${params.toString()}`;
}
