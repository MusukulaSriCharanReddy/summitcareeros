import { AlertCircle, ExternalLink, Loader2, Radar } from 'lucide-react';
import { useLiveSearch } from '../../hooks/useLiveSearch.ts';
import {
  buildGoogleSearchUrl,
  buildLinkedInInternshipsUrl,
  buildLinkedInJobsUrl,
} from '../../lib/links.ts';
import type { UserProfile } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { LiveSources } from './LiveSources.tsx';

const BUTTON =
  'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:border-sky-500 hover:text-sky-700';

/** Live opportunity scout: Google Search grounded openings plus one-click LinkedIn searches. */
export function LiveScoutCard({ profile, career }: { profile: UserProfile; career: string }) {
  const { result, loading, error, run } = useLiveSearch('opportunities');
  const location = profile.location || 'India';

  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Live opportunity scout"
        description="Searches the web right now for openings that fit you, with real source links. You apply yourself."
        action={
          <button
            type="button"
            onClick={() => void run(profile, career)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Radar className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{loading ? 'Searching…' : result ? 'Search again' : 'Search live openings'}</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <a className={BUTTON} href={buildLinkedInJobsUrl(career, location)} target="_blank" rel="noopener noreferrer">
          LinkedIn jobs: {career} <ExternalLink className="w-3 h-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a className={BUTTON} href={buildLinkedInInternshipsUrl(career, location)} target="_blank" rel="noopener noreferrer">
          LinkedIn internships <ExternalLink className="w-3 h-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <div aria-live="polite">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}
        {result && (
          <div className="space-y-4">
            {result.summary && <p className="text-sm text-slate-700">{result.summary}</p>}
            {result.opportunities.length === 0 ? (
              <p className="text-sm text-slate-500">No confirmed openings found right now. Try the LinkedIn links above.</p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.opportunities.map((o) => (
                  <li key={`${o.title}-${o.organization}`} className="p-4 rounded-xl border border-slate-200/80 space-y-1.5">
                    <div className="text-xs font-medium text-sky-700">{o.kind}</div>
                    <h3 className="text-sm font-semibold text-slate-900">{o.title}</h3>
                    <div className="text-xs text-slate-500">{o.organization}</div>
                    <p className="text-sm text-slate-700 leading-relaxed">{o.why_it_fits}</p>
                    <p className="text-xs text-slate-500">{o.how_to_apply}</p>
                    <a
                      className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline"
                      href={buildGoogleSearchUrl(`${o.title} ${o.organization}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Find the official page <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <LiveSources sources={result.sources} searchedAt={result.searchedAt} grounded={result.grounded} />
          </div>
        )}
      </div>
    </Card>
  );
}
