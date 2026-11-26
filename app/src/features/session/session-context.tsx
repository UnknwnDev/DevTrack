import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useApiClient } from "@/lib/api/api";
import { logActivityRequest } from "./session.services";
import type { ActiveSessionState, ActivityLogResponse } from "./types";

const ACTIVE_SESSION_STORAGE_KEY = "@devtracks/active_session";

interface SessionTimerContextValue {
  session: ActiveSessionState | null;
  isRunning: boolean;
  isPaused: boolean;
  elapsedSeconds: number;
  isSubmitting: boolean;
  error: string | null;
  createdActivityId: number | string | null;
  refreshTick: number;
  startSession: (goalId?: number | string | null) => Promise<void>;
  togglePause: () => Promise<void>;
  finishSession: (
    overrideGoalId?: number | string | null,
  ) => Promise<ActivityLogResponse | null>;
  discardSession: () => Promise<void>;
}

const SessionTimerContext = createContext<SessionTimerContextValue | null>(
  null,
);

function computeElapsedSeconds(session: ActiveSessionState | null): number {
  if (!session || session.status !== "active") return 0;
  const startMs = Date.parse(session.startTime);
  if (Number.isNaN(startMs)) return 0;

  const endReferenceMs = session.pausedAt
    ? Date.parse(session.pausedAt)
    : Date.now();
  const pausedMs = session.accumulatedPausedMs ?? 0;

  return Math.max(0, Math.floor((endReferenceMs - startMs - pausedMs) / 1000));
}

export function SessionTimerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const apiClient = useApiClient();
  const [session, setSession] = useState<ActiveSessionState | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdActivityId, setCreatedActivityId] = useState<
    number | string | null
  >(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const isRunning = session?.status === "active";
  const isPaused = Boolean(session?.status === "active" && session?.pausedAt);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(ACTIVE_SESSION_STORAGE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const saved: ActiveSessionState = JSON.parse(raw);
        if (saved.status === "active" && saved.startTime) {
          setSession(saved);
          setElapsedSeconds(computeElapsedSeconds(saved));
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isRunning || !session?.startTime) return;

    setElapsedSeconds(computeElapsedSeconds(session));

    if (isPaused) return;

    const interval = setInterval(() => {
      setElapsedSeconds(computeElapsedSeconds(session));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, session]);

  const startSession = useCallback(async (goalId?: number | string | null) => {
    const nextSession: ActiveSessionState = {
      goalId: goalId ?? null,
      startTime: new Date().toISOString(),
      pausedAt: null,
      accumulatedPausedMs: 0,
      status: "active",
    };

    setError(null);
    setCreatedActivityId(null);
    setElapsedSeconds(0);
    setSession(nextSession);
    await AsyncStorage.setItem(
      ACTIVE_SESSION_STORAGE_KEY,
      JSON.stringify(nextSession),
    );
  }, []);

  const togglePause = useCallback(async () => {
    if (!session || session.status !== "active") return;

    let updated: ActiveSessionState;

    if (!session.pausedAt) {
      updated = {
        ...session,
        pausedAt: new Date().toISOString(),
      };
    } else {
      const pauseDuration = Math.max(
        0,
        Date.now() - Date.parse(session.pausedAt),
      );
      updated = {
        ...session,
        pausedAt: null,
        accumulatedPausedMs: (session.accumulatedPausedMs ?? 0) + pauseDuration,
      };
    }

    setSession(updated);
    setElapsedSeconds(computeElapsedSeconds(updated));
    await AsyncStorage.setItem(
      ACTIVE_SESSION_STORAGE_KEY,
      JSON.stringify(updated),
    );
  }, [session]);

  const finishSession = useCallback(
    async (overrideGoalId?: number | string | null) => {
      if (!session || session.status !== "active") return null;

      setIsSubmitting(true);
      setError(null);

      try {
        const extraPause = session.pausedAt
          ? Math.max(0, Date.now() - Date.parse(session.pausedAt))
          : 0;
        const totalPausedMs = (session.accumulatedPausedMs ?? 0) + extraPause;
        const adjustedStartTime = new Date(
          Date.parse(session.startTime) + totalPausedMs,
        ).toISOString();

        const response = await logActivityRequest(apiClient, {
          goal_id:
            overrideGoalId !== undefined
              ? overrideGoalId
              : (session.goalId ?? null),
          start_time: adjustedStartTime,
          end_time: new Date().toISOString(),
        });

        await AsyncStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        setCreatedActivityId(response.id);
        setSession(null);
        setElapsedSeconds(0);
        setRefreshTick((prev) => prev + 1);
        return response;
      } catch (err) {
        console.error("finishSession failed:", err);
        setError(err instanceof Error ? err.message : "Failed to save session");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, session],
  );

  const discardSession = useCallback(async () => {
    await AsyncStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    setSession(null);
    setElapsedSeconds(0);
    setError(null);
  }, []);

  return (
    <SessionTimerContext.Provider
      value={{
        session,
        isRunning,
        isPaused,
        elapsedSeconds,
        isSubmitting,
        error,
        createdActivityId,
        refreshTick,
        startSession,
        togglePause,
        finishSession,
        discardSession,
      }}
    >
      {children}
    </SessionTimerContext.Provider>
  );
}

export function useStartSession() {
  const ctx = useContext(SessionTimerContext);
  if (!ctx) {
    throw new Error(
      "useStartSession must be used inside a SessionTimerProvider",
    );
  }
  return ctx;
}
