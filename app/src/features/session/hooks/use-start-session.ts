import { useCallback, useEffect, useState } from "react";
import { useApiClient } from "@/lib/api/api";
import { logActivityRequest } from "../session.services";
import type { ActiveSessionState } from "../types";

export function useStartSession() {
  const apiClient = useApiClient();
  const [session, setSession] = useState<ActiveSessionState | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdActivityId, setCreatedActivityId] = useState<
    number | string | null
  >(null);

  const isRunning = session?.status === "active";

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Purely local — no API call when starting
  const startSession = useCallback((goalId?: number | string | null) => {
    setError(null);
    setCreatedActivityId(null);
    setElapsedSeconds(0);
    setSession({
      goalId: goalId ?? null,
      startTime: new Date().toISOString(),
      status: "active",
    });
  }, []);

  // Sends the single POST /activities request only when the session finishes
  const finishSession = useCallback(
    async (overrideGoalId?: number | string | null) => {
      if (!session || session.status !== "active") return;

      setIsSubmitting(true);
      setError(null);

      try {
        const response = await logActivityRequest(apiClient, {
          goal_id:
            overrideGoalId !== undefined
              ? overrideGoalId
              : (session.goalId ?? null),
          start_time: session.startTime,
          end_time: new Date().toISOString(),
        });

        setCreatedActivityId(response.id);
        setSession({ ...session, status: "completed" });
        return response;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save session");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, session],
  );

  const discardSession = useCallback(() => {
    setSession(null);
    setElapsedSeconds(0);
    setError(null);
  }, []);

  return {
    session,
    isRunning,
    elapsedSeconds,
    isSubmitting,
    error,
    createdActivityId,
    startSession,
    finishSession,
    discardSession,
  };
}
