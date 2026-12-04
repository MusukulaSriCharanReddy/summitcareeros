import { AlertCircle, CheckCircle2, Circle, Loader2, RefreshCw } from 'lucide-react';
import type { PipelineAgent } from '../types/career.ts';
import { MountainPeakLogo } from './Header.tsx';

export type { PipelineAgent };

/** Props for Screen 2 live 5-agent generation pipeline view. */
export interface AgentPipelineScreenProps {
  studentName: string;
  agents: PipelineAgent[];
  errorMessage: string | null;
  onRetry: () => void;
  onBackToOnboarding: () => void;
}

/** Screen 2: Displays live progress of the 5 specialist AI agents with accessible status announcements. */
export function AgentPipelineScreen({
  studentName,
  agents,
  errorMessage,
  onRetry,
  onBackToOnboarding,
}: AgentPipelineScreenProps) {
  const doneCount = agents.filter((a) => a.status === 'done').length;
  const activeAgent = agents.find((a) => a.status === 'running');

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-7 sm:p-10 space-y-8">
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {errorMessage
            ? `Plan generation paused: ${errorMessage}`
            : activeAgent
              ? `${activeAgent.name} is running. ${doneCount} of ${agents.length} agents complete.`
              : `${doneCount} of ${agents.length} agents complete.`}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-sky-700">
              <MountainPeakLogo className="w-5 h-5" />
              <span>Building your Career OS</span>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {doneCount} / {agents.length} complete
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Charting {studentName ? `${studentName}'s` : 'your'} path to clarity
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Five specialist agents are reviewing your profile, mapping realistic Indian career
            routes, checking verified portals, and planning your first week.
          </p>
        </div>

        <ol
          aria-live="polite"
          aria-label="Career OS generation pipeline status"
          className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden"
        >
          {agents.map((agent, idx) => {
            const statusText =
              agent.status === 'done'
                ? 'Done'
                : agent.status === 'running'
                  ? 'Running'
                  : agent.status === 'error'
                    ? 'Paused'
                    : 'Waiting';

            return (
              <li
                key={agent.id}
                className={`px-4 py-4 flex items-center justify-between gap-4 transition-colors ${
                  agent.status === 'running' ? 'bg-sky-50/60' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="shrink-0">
                    {agent.status === 'done' && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    )}
                    {agent.status === 'running' && (
                      <Loader2 className="w-5 h-5 text-sky-600 animate-spin" aria-hidden="true" />
                    )}
                    {agent.status === 'waiting' && (
                      <Circle className="w-5 h-5 text-slate-300" aria-hidden="true" />
                    )}
                    {agent.status === 'error' && (
                      <AlertCircle className="w-5 h-5 text-rose-600" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="font-mono tabular-nums text-slate-400 mr-1.5">
                        0{idx + 1}.
                      </span>
                      {agent.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{agent.role}</p>
                  </div>
                </div>

                <span
                  className={`text-xs font-medium shrink-0 ${
                    agent.status === 'done'
                      ? 'text-emerald-700'
                      : agent.status === 'running'
                        ? 'text-sky-700'
                        : agent.status === 'error'
                          ? 'text-rose-700'
                          : 'text-slate-400'
                  }`}
                >
                  {statusText}
                </span>
              </li>
            );
          })}
        </ol>

        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-50/80 border border-rose-200 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-rose-900">
                  Could not finish generating your plan
                </p>
                <p className="text-sm text-rose-800">{errorMessage}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try again</span>
              </button>
              <button
                type="button"
                onClick={onBackToOnboarding}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Edit profile
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
