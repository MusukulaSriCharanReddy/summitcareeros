import { useCallback, useRef, useState } from 'react';
import { CLIENT_API_ROUTES } from '../lib/constants.ts';
import { postJson } from '../lib/http.ts';
import type { LiveSearchResult, UserProfile } from '../types/career.ts';

/** On-demand Google Search grounded lookup for live openings or rising skills. */
export function useLiveSearch(mode: LiveSearchResult['mode']) {
  const [result, setResult] = useState<LiveSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const run = useCallback(
    async (profile: UserProfile, career: string) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setLoading(true);
      setError(null);
      try {
        const data = await postJson<LiveSearchResult>(
          CLIENT_API_ROUTES.live,
          { profile, career, mode },
          'Live search could not finish right now. Please try again.'
        );
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Live search failed. Please try again.');
      } finally {
        inFlight.current = false;
        setLoading(false);
      }
    },
    [mode]
  );

  return { result, loading, error, run };
}
