import { useCallback, useState } from 'react';
import { AgentPipelineScreen } from './components/AgentPipelineScreen.tsx';
import { DashboardScreen } from './components/DashboardScreen.tsx';
import { Header } from './components/Header.tsx';
import { OnboardingScreen } from './components/OnboardingScreen.tsx';
import { useCareerPlan } from './hooks/useCareerPlan.ts';
import { usePersistentState } from './hooks/usePersistentState.ts';
import { scrollToTop } from './lib/scroll.ts';
import type { AppScreen, UserProfile } from './types/career.ts';

/** Root application component coordinating Onboarding, Agent Pipeline, and Dashboard screens. */
export default function App() {
  const {
    hasInitialPlan,
    profile,
    plan,
    checks,
    tracker,
    chat,
    activeTab,
    updateProfile,
    applyGeneratedPlan,
    resetAllState,
    selectTab,
    toggleCheck,
    trackOpportunity,
    addTrackerItem,
    updateTrackerItem,
    deleteTrackerItem,
    updateChat,
  } = usePersistentState();

  const [screen, setScreen] = useState<AppScreen>(hasInitialPlan ? 'dashboard' : 'onboarding');

  const handlePipelineStart = useCallback(() => setScreen('pipeline'), []);
  const handlePipelineReady = useCallback(() => setScreen('dashboard'), []);

  const { agents, pipelineError, runPipeline, retryPipeline, clearTimers, resetPipeline } =
    useCareerPlan({
      onStart: handlePipelineStart,
      onComplete: applyGeneratedPlan,
      onReadyToShow: handlePipelineReady,
    });

  const handleOnboardingSubmit = (submittedProfile: UserProfile) => {
    updateProfile(submittedProfile);
    void runPipeline(submittedProfile, false);
  };

  const handleNewProfile = () => {
    resetPipeline();
    resetAllState();
    setScreen('onboarding');
    scrollToTop();
  };

  const handleSavePdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-sky-700 focus:border focus:border-sky-300 focus:rounded-lg focus:text-sm focus:font-medium no-print"
      >
        Skip to main content
      </a>

      <Header hasPlan={Boolean(plan)} onNewProfile={handleNewProfile} onSavePdf={handleSavePdf} />

      <div id="main-content" className="flex-1">
        {screen === 'onboarding' && (
          <OnboardingScreen initialProfile={profile} onSubmit={handleOnboardingSubmit} />
        )}

        {screen === 'pipeline' && (
          <AgentPipelineScreen
            studentName={profile.name}
            agents={agents}
            errorMessage={pipelineError}
            onRetry={() => retryPipeline(profile)}
            onBackToOnboarding={() => {
              clearTimers();
              setScreen('onboarding');
            }}
          />
        )}

        {screen === 'dashboard' && plan && (
          <DashboardScreen
            profile={profile}
            plan={plan}
            activeTab={activeTab}
            onSelectTab={selectTab}
            checks={checks}
            onToggleCheck={toggleCheck}
            tracker={tracker}
            onTrackOpportunity={trackOpportunity}
            onAddTrackerItem={addTrackerItem}
            onUpdateTrackerItem={updateTrackerItem}
            onDeleteTrackerItem={deleteTrackerItem}
            chat={chat}
            onUpdateChat={updateChat}
          />
        )}
      </div>

      <footer className="mt-12 border-t border-slate-200/70 bg-white/60 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>You stay in control — Summit suggests, you decide.</span>
          <span>Summit · AI Career OS</span>
        </div>
      </footer>
    </div>
  );
}
