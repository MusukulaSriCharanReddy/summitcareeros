import { useCallback, useRef, useState } from 'react';
import { CLIENT_API_ROUTES } from '../lib/constants.ts';
import { postJson } from '../lib/http.ts';
import type { OpportunityMatchResult, StrategistResult, UserProfile } from '../types/career.ts';

interface UseOpportunityMatchOptions {
  profile: UserProfile;
  strategist: StrategistResult;
}

/**
 * Manages Tab 7 "Match me to an opportunity" evaluation state and API submission
 * with in-flight deduplication.
 */
export function useOpportunityMatch({ profile, strategist }: UseOpportunityMatchOptions) {
  const [opportunityText, setOpportunityText] = useState('');
  const [matchResult, setMatchResult] = useState<OpportunityMatchResult | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const matchingRef = useRef(false);

  const runMatch = useCallback(async () => {
    if (matchingRef.current) return;
    const trimmed = opportunityText.trim();
    if (!trimmed) {
      setMatchError('Paste an internship, hackathon, scholarship, or job description first.');
      return;
    }

    matchingRef.current = true;
    setMatching(true);
    setMatchError(null);

    try {
      const data = await postJson<OpportunityMatchResult>(
        CLIENT_API_ROUTES.match,
        { profile, strategist, opportunityText: trimmed },
        'Could not evaluate this opportunity right now. Please try again.'
      );
      setMatchResult(data);
    } catch (err) {
      setMatchError(
        err instanceof Error ? err.message : 'Summit could not connect right now. Please try again.'
      );
    } finally {
      matchingRef.current = false;
      setMatching(false);
    }
  }, [opportunityText, profile, strategist]);

  return {
    opportunityText,
    setOpportunityText,
    matchResult,
    matching,
    matchError,
    runMatch,
  };
}
