import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useLiveSearch } from '../../hooks/useLiveSearch.ts';
import type { UserProfile } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';
import { LiveSources } from './LiveSources.tsx';

/** "What's new for your path": skills rising in demand right now, grounded in Google Search. */
export function SkillPulseCard({ profile, career }: { profile: UserProfile; career: string }) {
  const { result, loading, error, run } = useLiveSearch('skills');
  return (
    <Card className="space-y-5">
      <SectionHeader
        title="What's new for your path"
        description={`Skills rising in demand for ${career} right now, checked against live web sources.`}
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
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{loading ? 'Checking…' : result ? 'Check again' : 'Check for updates'}</span>
          </button>
        }
      />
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
            <ul className="divide-y divide-slate-100">
              {result.skills.map((s) => (
                <li key={s.skill} className="py-3 first:pt-0 grid grid-cols-1 md:grid-cols-3 gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{s.skill}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.why_now}</p>
                  <p className="text-sm text-emerald-700 leading-relaxed">
                    <span className="font-medium">This week: </span>
                    {s.first_step}
                  </p>
                </li>
              ))}
            </ul>
            <LiveSources sources={result.sources} searchedAt={result.searchedAt} grounded={result.grounded} />
          </div>
        )}
      </div>
    </Card>
  );
}
