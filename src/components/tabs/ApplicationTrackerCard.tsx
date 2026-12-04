import { useState, type FormEvent } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { APPLICATION_STATUS_OPTIONS } from '../../lib/constants.ts';
import { getDaysLeftInfo } from '../../lib/dates.ts';
import { isSafeHttpUrl } from '../../lib/urls.ts';
import type { ApplicationStatus, TrackerItem } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 7 Application Tracker card. */
export interface ApplicationTrackerCardProps {
  tracker: TrackerItem[];
  onAddTrackerItem: (item: Omit<TrackerItem, 'id'>) => void;
  onUpdateTrackerItem: (id: string, patch: Partial<TrackerItem>) => void;
  onDeleteTrackerItem: (id: string) => void;
}

/** Tracks hackathons, scholarships, internships, and jobs with days-left countdowns. */
export function ApplicationTrackerCard({
  tracker,
  onAddTrackerItem,
  onUpdateTrackerItem,
  onDeleteTrackerItem,
}: ApplicationTrackerCardProps) {
  const [newName, setNewName] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newStatus, setNewStatus] = useState<ApplicationStatus>('Saved');

  const handleAddTracker = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddTrackerItem({
      name: newName.trim(),
      deadline: newDeadline,
      status: newStatus,
    });
    setNewName('');
    setNewDeadline('');
    setNewStatus('Saved');
  };

  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Application tracker"
        description="Track hackathons, scholarships, internships, or jobs you plan to apply for. Add deadlines you confirm on the official site."
      />

      <form onSubmit={handleAddTracker} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <label htmlFor="tracker-name-input" className="sr-only">
          Opportunity name
        </label>
        <input
          id="tracker-name-input"
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Opportunity name (e.g., Smart India Hackathon)"
          className="sm:col-span-5 px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
        />
        <input
          type="date"
          value={newDeadline}
          onChange={(e) => setNewDeadline(e.target.value)}
          aria-label="Deadline date"
          className="sm:col-span-3 px-3 py-2 text-sm font-mono tabular-nums text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
        />
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as ApplicationStatus)}
          aria-label="Application status"
          className="sm:col-span-2 px-3 py-2 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
        >
          {APPLICATION_STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>

      {tracker.length === 0 ? (
        <EmptyState
          title="No tracked opportunities yet"
          description="Click “+ Track” on any card in the Opportunities tab, or add one above."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Opportunity</th>
                <th className="py-2.5 px-3">Deadline</th>
                <th className="py-2.5 px-3">Time left</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {tracker.map((item) => {
                const daysInfo = getDaysLeftInfo(item.deadline);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      <div className="flex items-center gap-1.5">
                        <span>{item.name}</span>
                        {isSafeHttpUrl(item.url) && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${item.name} in a new tab`}
                            className="text-sky-600 hover:text-sky-800"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="date"
                        value={item.deadline}
                        onChange={(e) => onUpdateTrackerItem(item.id, { deadline: e.target.value })}
                        aria-label={`Deadline for ${item.name}`}
                        className="px-2 py-1 text-xs font-mono tabular-nums text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500"
                      />
                    </td>
                    <td
                      className={`py-3 px-3 text-xs font-mono tabular-nums whitespace-nowrap ${daysInfo.tone}`}
                    >
                      {daysInfo.label}
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onUpdateTrackerItem(item.id, {
                            status: e.target.value as ApplicationStatus,
                          })
                        }
                        aria-label={`Status for ${item.name}`}
                        className="px-2.5 py-1 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500"
                      >
                        {APPLICATION_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTrackerItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
