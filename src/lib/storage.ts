import type {
  CareerPlan,
  ChatMessage,
  DashboardTab,
  TrackerItem,
  UserProfile,
} from '../types/career.ts';

const KEYS = {
  profile: 'summit_career_os_profile_v1',
  plan: 'summit_career_os_plan_v1',
  checks: 'summit_career_os_checks_v1',
  tracker: 'summit_career_os_tracker_v1',
  chat: 'summit_career_os_chat_v1',
  tab: 'summit_career_os_tab_v1',
} as const;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/** Shape of all Summit Career OS state hydrated from browser localStorage. */
export interface StoredCareerState {
  profile: UserProfile | null;
  plan: CareerPlan | null;
  checks: Record<string, boolean>;
  tracker: TrackerItem[];
  chat: ChatMessage[];
  tab: DashboardTab;
}

/**
 * Loads all persisted Summit Career OS state from browser localStorage,
 * safely returning defaults if data is missing or corrupted.
 */
export function loadStoredState(): StoredCareerState {
  return {
    profile: safeGet<UserProfile | null>(KEYS.profile, null),
    plan: safeGet<CareerPlan | null>(KEYS.plan, null),
    checks: safeGet<Record<string, boolean>>(KEYS.checks, {}),
    tracker: safeGet<TrackerItem[]>(KEYS.tracker, []),
    chat: safeGet<ChatMessage[]>(KEYS.chat, []),
    tab: safeGet<DashboardTab>(KEYS.tab, 'discover'),
  };
}

/** Persists the student onboarding profile to localStorage. */
export function saveProfile(profile: UserProfile): void {
  safeSet(KEYS.profile, profile);
}

/** Persists the generated Career OS plan to localStorage. */
export function savePlan(plan: CareerPlan): void {
  safeSet(KEYS.plan, plan);
}

/** Persists checklist completion state across roadmap, daily, and weekly tasks. */
export function saveChecks(checks: Record<string, boolean>): void {
  safeSet(KEYS.checks, checks);
}

/** Persists the application tracker list to localStorage. */
export function saveTracker(tracker: TrackerItem[]): void {
  safeSet(KEYS.tracker, tracker);
}

/** Persists Tab 8 AI Career Agent chat history to localStorage. */
export function saveChat(chat: ChatMessage[]): void {
  safeSet(KEYS.chat, chat);
}

/** Persists the active dashboard tab identifier to localStorage. */
export function saveTab(tab: DashboardTab): void {
  safeSet(KEYS.tab, tab);
}

/** Removes all Summit Career OS keys from localStorage when starting a new profile. */
export function clearAllStoredState(): void {
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}
