import { useRef, type KeyboardEvent } from 'react';
import { DASHBOARD_TABS } from '../lib/constants.ts';
import { calculatePlanProgress } from '../lib/progress.ts';
import type {
  CareerPlan,
  ChatMessage,
  DashboardTab,
  TrackerItem,
  UserProfile,
} from '../types/career.ts';
import { DashboardOverviewCard } from './DashboardOverviewCard.tsx';
import { PrintPlanReport } from './PrintPlanReport.tsx';
import { AgentTab } from './tabs/AgentTab.tsx';
import { BuildTab } from './tabs/BuildTab.tsx';
import { DiscoverTab } from './tabs/DiscoverTab.tsx';
import { IdentityTab } from './tabs/IdentityTab.tsx';
import { JobsTab } from './tabs/JobsTab.tsx';
import { LearnTab } from './tabs/LearnTab.tsx';
import { OpportunitiesTab } from './tabs/OpportunitiesTab.tsx';
import { RoadmapTab } from './tabs/RoadmapTab.tsx';

/** Props for the 8-tab Career OS DashboardScreen. */
export interface DashboardScreenProps {
  profile: UserProfile;
  plan: CareerPlan;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  tracker: TrackerItem[];
  onTrackOpportunity: (opportunityId: string, name: string, url: string) => void;
  onAddTrackerItem: (item: Omit<TrackerItem, 'id'>) => void;
  onUpdateTrackerItem: (id: string, patch: Partial<TrackerItem>) => void;
  onDeleteTrackerItem: (id: string) => void;
  chat: ChatMessage[];
  onUpdateChat: (messages: ChatMessage[]) => void;
}

/** Main Career OS dashboard housing the top overview card, WAI-ARIA tablist, and 8 tabs. */
export function DashboardScreen({
  profile,
  plan,
  activeTab,
  onSelectTab,
  checks,
  onToggleCheck,
  tracker,
  onTrackOpportunity,
  onAddTrackerItem,
  onUpdateTrackerItem,
  onDeleteTrackerItem,
  chat,
  onUpdateChat,
}: DashboardScreenProps) {
  const { strategist, scoutCoach } = plan;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const progress = calculatePlanProgress(strategist, scoutCoach, checks);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % DASHBOARD_TABS.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = DASHBOARD_TABS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      onSelectTab(DASHBOARD_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <DashboardOverviewCard
        profile={profile}
        strategist={strategist}
        scoutCoach={scoutCoach}
        progress={progress}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start no-print">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <div
            role="tablist"
            aria-label="Career OS sections"
            className="bg-white rounded-2xl border border-slate-200/80 p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible"
          >
            {DASHBOARD_TABS.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => onSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                    active
                      ? 'bg-sky-50 text-sky-800 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-xs w-4 shrink-0 ${
                      active ? 'text-sky-600 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {tab.num}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
          className="lg:col-span-9 min-w-0"
        >
          {activeTab === 'discover' && (
            <DiscoverTab profile={profile} strategist={strategist} insights={plan.insights} />
          )}
          {activeTab === 'roadmap' && (
            <RoadmapTab strategist={strategist} checks={checks} onToggleCheck={onToggleCheck} />
          )}
          {activeTab === 'learn' && (
            <LearnTab
              profile={profile}
              strategist={strategist}
              checks={checks}
              onToggleCheck={onToggleCheck}
            />
          )}
          {activeTab === 'build' && <BuildTab strategist={strategist} />}
          {activeTab === 'opportunities' && (
            <OpportunitiesTab
              scoutCoach={scoutCoach}
              tracker={tracker}
              onTrackOpportunity={onTrackOpportunity}
            />
          )}
          {activeTab === 'identity' && <IdentityTab scoutCoach={scoutCoach} />}
          {activeTab === 'jobs' && (
            <JobsTab
              profile={profile}
              strategist={strategist}
              scoutCoach={scoutCoach}
              tracker={tracker}
              onAddTrackerItem={onAddTrackerItem}
              onUpdateTrackerItem={onUpdateTrackerItem}
              onDeleteTrackerItem={onDeleteTrackerItem}
            />
          )}
          {activeTab === 'agent' && (
            <AgentTab
              profile={profile}
              strategist={strategist}
              scoutCoach={scoutCoach}
              checks={checks}
              onToggleCheck={onToggleCheck}
              chat={chat}
              onUpdateChat={onUpdateChat}
            />
          )}
        </main>
      </div>

      <PrintPlanReport profile={profile} plan={plan} />
    </div>
  );
}
