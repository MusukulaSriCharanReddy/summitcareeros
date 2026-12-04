import { useCallback, useState } from 'react';
import { DEFAULT_PROFILE } from '../data/catalog.ts';
import {
  clearAllStoredState,
  loadStoredState,
  saveChat,
  saveChecks,
  savePlan,
  saveProfile,
  saveTab,
  saveTracker,
} from '../lib/storage.ts';
import type {
  CareerPlan,
  ChatMessage,
  DashboardTab,
  TrackerItem,
  UserProfile,
} from '../types/career.ts';

function createTrackerId(): string {
  return `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Manages persisted Summit Career OS state (profile, generated plan, checklist progress,
 * application tracker, chat history, and active tab) synchronized with localStorage.
 */
export function usePersistentState() {
  const [initial] = useState(() => loadStoredState());

  const [profile, setProfile] = useState<UserProfile>(initial.profile ?? DEFAULT_PROFILE);
  const [plan, setPlan] = useState<CareerPlan | null>(initial.plan);
  const [checks, setChecks] = useState<Record<string, boolean>>(initial.checks);
  const [tracker, setTracker] = useState<TrackerItem[]>(initial.tracker);
  const [chat, setChat] = useState<ChatMessage[]>(initial.chat);
  const [activeTab, setActiveTab] = useState<DashboardTab>(initial.tab);

  const hasInitialPlan = Boolean(initial.plan && initial.profile);

  const updateProfile = useCallback((nextProfile: UserProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
  }, []);

  const applyGeneratedPlan = useCallback((targetProfile: UserProfile, fullPlan: CareerPlan) => {
    setProfile(targetProfile);
    setPlan(fullPlan);
    setChecks({});
    setTracker([]);
    setChat([]);
    setActiveTab('discover');

    saveProfile(targetProfile);
    savePlan(fullPlan);
    saveChecks({});
    saveTracker([]);
    saveChat([]);
    saveTab('discover');
  }, []);

  const resetAllState = useCallback(() => {
    clearAllStoredState();
    setProfile(DEFAULT_PROFILE);
    setPlan(null);
    setChecks({});
    setTracker([]);
    setChat([]);
    setActiveTab('discover');
  }, []);

  const selectTab = useCallback((tab: DashboardTab) => {
    setActiveTab(tab);
    saveTab(tab);
  }, []);

  const toggleCheck = useCallback((key: string) => {
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveChecks(next);
      return next;
    });
  }, []);

  const trackOpportunity = useCallback((opportunityId: string, name: string, url: string) => {
    setTracker((prev) => {
      if (prev.some((t) => t.opportunityId === opportunityId)) return prev;
      const next: TrackerItem[] = [
        ...prev,
        {
          id: createTrackerId(),
          opportunityId,
          name,
          url,
          deadline: '',
          status: 'Saved',
        },
      ];
      saveTracker(next);
      return next;
    });
  }, []);

  const addTrackerItem = useCallback((item: Omit<TrackerItem, 'id'>) => {
    setTracker((prev) => {
      const next: TrackerItem[] = [...prev, { ...item, id: createTrackerId() }];
      saveTracker(next);
      return next;
    });
  }, []);

  const updateTrackerItem = useCallback((id: string, patch: Partial<TrackerItem>) => {
    setTracker((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...patch } : t));
      saveTracker(next);
      return next;
    });
  }, []);

  const deleteTrackerItem = useCallback((id: string) => {
    setTracker((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTracker(next);
      return next;
    });
  }, []);

  const updateChat = useCallback((messages: ChatMessage[]) => {
    setChat(messages);
    saveChat(messages);
  }, []);

  return {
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
  };
}
