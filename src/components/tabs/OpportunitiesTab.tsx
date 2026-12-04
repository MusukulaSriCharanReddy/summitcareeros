import { Check, ExternalLink, Plus } from 'lucide-react';
import { OPPORTUNITIES_BY_ID } from '../../data/catalog.ts';
import type { ScoutCoachResult, TrackerItem } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 5 Verified Opportunities view. */
export interface OpportunitiesTabProps {
  scoutCoach: ScoutCoachResult;
  tracker: TrackerItem[];
  onTrackOpportunity: (opportunityId: string, name: string, url: string) => void;
}

/** Tab 5: Verified Indian hackathons, scholarships, and portals matched to the student's stage. */
export function OpportunitiesTab({
  scoutCoach,
  tracker,
  onTrackOpportunity,
}: OpportunitiesTabProps) {
  const trackedIds = new Set(tracker.map((t) => t.opportunityId).filter(Boolean));
  const validPicks = scoutCoach.opportunities
    .map((pick) => ({
      pick,
      catalog: OPPORTUNITIES_BY_ID[pick.id],
    }))
    .filter((entry) => Boolean(entry.catalog));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SectionHeader
          title="Verified opportunities for your stage"
          description="Every link below comes directly from Summit’s verified directory."
        />
        <div className="px-4 py-3 rounded-xl bg-sky-50/70 border border-sky-200/70 text-sm text-slate-700">
          Note: dates change every year — confirm details on the official site; you apply yourself.
        </div>
      </div>

      {validPicks.length === 0 ? (
        <EmptyState
          variant="card"
          description="No verified opportunities were matched for this plan yet. You can add any opportunity manually in the Internships & Jobs tab."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {validPicks.map(({ pick, catalog }) => {
            const isTracked = trackedIds.has(catalog.id);
            return (
              <Card key={catalog.id} as="article" className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">{catalog.category}</div>
                    <h3 className="text-base font-semibold text-slate-900">{catalog.name}</h3>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{pick.why}</p>

                  <div className="pt-3 border-t border-slate-100 text-sm text-slate-700">
                    <span className="font-medium text-slate-900">First step: </span>
                    {pick.action}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <a
                    href={catalog.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-800 hover:underline underline-offset-2 whitespace-nowrap"
                  >
                    <span>Open site</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onTrackOpportunity(catalog.id, catalog.name, catalog.url)}
                    disabled={isTracked}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isTracked
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50/50 cursor-pointer'
                    }`}
                  >
                    {isTracked ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tracked</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Track</span>
                      </>
                    )}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
