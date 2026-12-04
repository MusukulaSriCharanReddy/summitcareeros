import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CLIENT_API_ROUTES,
  INITIAL_PIPELINE_AGENTS,
  PIPELINE_STEP_DELAYS_MS,
} from '../lib/constants.ts';
import { postJson } from '../lib/http.ts';
import { scrollToTop } from '../lib/scroll.ts';
import type {
  AgentStatus,
  CareerPlan,
  InsightsResult,
  PipelineAgent,
  ScoutCoachResult,
  StrategistResult,
  UserProfile,
} from '../types/career.ts';

interface UseCareerPlanOptions {
  onStart: () => void;
  onComplete: (profile: UserProfile, plan: CareerPlan) => void;
  onReadyToShow: () => void;
}

/**
 * Orchestrates the 2-call, 5-agent Gemini career plan pipeline with progressive agent status
 * updates, in-flight deduplication, strategist retry caching, and timer cleanup.
 */
export function useCareerPlan({ onStart, onComplete, onReadyToShow }: UseCareerPlanOptions) {
  const [agents, setAgents] = useState<PipelineAgent[]>(() =>
    INITIAL_PIPELINE_AGENTS.map((a) => ({ ...a }))
  );
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const cachedStrategistRef = useRef<StrategistResult | null>(null);
  const pipelineInFlightRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setAgentStatuses = useCallback((statusMap: Record<string, AgentStatus>) => {
    setAgents((prev) => prev.map((a) => (statusMap[a.id] ? { ...a, status: statusMap[a.id] } : a)));
  }, []);

  const resetPipeline = useCallback(() => {
    clearTimers();
    cachedStrategistRef.current = null;
    setPipelineError(null);
  }, [clearTimers]);

  const runPipeline = useCallback(
    async (targetProfile: UserProfile, reuseStrategist = false) => {
      if (pipelineInFlightRef.current) return;
      pipelineInFlightRef.current = true;
      clearTimers();
      setPipelineError(null);
      onStart();
      scrollToTop();

      if (!reuseStrategist) {
        cachedStrategistRef.current = null;
        setAgents(
          INITIAL_PIPELINE_AGENTS.map((a) => ({
            ...a,
            status: a.id === 'analyst' ? 'running' : 'waiting',
          }))
        );
      }

      try {
        let strategistData = reuseStrategist ? cachedStrategistRef.current : null;

        if (!strategistData) {
          const t1 = window.setTimeout(() => {
            setAgentStatuses({ analyst: 'done', strategist: 'running' });
          }, PIPELINE_STEP_DELAYS_MS.analystDone);
          timersRef.current.push(t1);

          strategistData = await postJson<StrategistResult>(
            CLIENT_API_ROUTES.strategist,
            { profile: targetProfile },
            'Career Strategist could not finish right now. Please try again.'
          );
          cachedStrategistRef.current = strategistData;
        }

        clearTimers();
        setAgentStatuses({
          analyst: 'done',
          strategist: 'done',
          scout: 'running',
          coach: 'waiting',
          planner: 'waiting',
        });

        const t2 = window.setTimeout(() => {
          setAgentStatuses({ scout: 'done', coach: 'running' });
        }, PIPELINE_STEP_DELAYS_MS.scoutDone);
        const t3 = window.setTimeout(() => {
          setAgentStatuses({ coach: 'done', planner: 'running' });
        }, PIPELINE_STEP_DELAYS_MS.coachDone);
        timersRef.current.push(t2, t3);

        // Career Analyst insights run in parallel and never block the plan if they fail.
        const insightsPromise = postJson<InsightsResult>(
          CLIENT_API_ROUTES.insights,
          { profile: targetProfile, strategist: strategistData },
          'Career comparison could not finish right now.'
        ).catch(() => undefined);

        const scoutCoachData = await postJson<ScoutCoachResult>(
          CLIENT_API_ROUTES.scoutCoach,
          { profile: targetProfile, strategist: strategistData },
          'Opportunity Scout could not finish right now. Please try again.'
        );
        const insightsData = await insightsPromise;

        clearTimers();
        setAgentStatuses({
          analyst: 'done',
          strategist: 'done',
          scout: 'done',
          coach: 'done',
          planner: 'done',
        });

        const fullPlan: CareerPlan = {
          strategist: strategistData,
          scoutCoach: scoutCoachData,
          ...(insightsData ? { insights: insightsData } : {}),
          generatedAt: new Date().toISOString(),
        };

        onComplete(targetProfile, fullPlan);

        const tDone = window.setTimeout(() => {
          onReadyToShow();
          scrollToTop();
        }, PIPELINE_STEP_DELAYS_MS.completeTransition);
        timersRef.current.push(tDone);
      } catch (err) {
        clearTimers();
        setAgents((prev) =>
          prev.map((a) => (a.status === 'running' ? { ...a, status: 'error' } : a))
        );
        setPipelineError(
          err instanceof Error ? err.message : 'Summit is busy right now. Please click Try again.'
        );
      } finally {
        pipelineInFlightRef.current = false;
      }
    },
    [clearTimers, onComplete, onReadyToShow, onStart, setAgentStatuses]
  );

  const retryPipeline = useCallback(
    (profile: UserProfile) => {
      void runPipeline(profile, Boolean(cachedStrategistRef.current));
    },
    [runPipeline]
  );

  return {
    agents,
    pipelineError,
    runPipeline,
    retryPipeline,
    clearTimers,
    resetPipeline,
  };
}
