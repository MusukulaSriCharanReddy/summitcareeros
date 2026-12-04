import { ExternalLink } from 'lucide-react';
import type { GroundedSource } from '../../types/career.ts';

/** Source links returned by Google Search grounding (never written by the model). */
export function LiveSources({
  sources,
  searchedAt,
  grounded = true,
}: {
  sources: GroundedSource[];
  searchedAt: string;
  grounded?: boolean;
}) {
  if (!grounded) {
    return (
      <p role="note" className="pt-4 border-t border-slate-100 text-xs text-amber-700">
        Live web search is busy right now, so these are AI suggestions from general knowledge, not live
        listings. Check dates and eligibility on the official site before applying.
      </p>
    );
  }
  if (sources.length === 0) return null;
  const when = new Date(searchedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <div className="pt-4 border-t border-slate-100 space-y-2">
      <h3 className="text-xs font-medium text-slate-500">
        Sources from Google Search · searched {when} · always confirm on the official site
      </h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline"
            >
              {s.title}
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
