import { useCallback, useEffect, useState } from "react";
import { useApiClient } from "@/lib/api/api";
import {
  createGoalRequest,
  fetchGoalsRequest,
  toggleGoalCompletionRequest,
} from "../goals.services";
import type { GoalCreatePayload, GoalRecord } from "../types";

export function useGoals() {
  const apiClient = useApiClient();
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGoals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchGoalsRequest(apiClient);
      setGoals(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load goals");
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void loadGoals();
  }, [loadGoals]);

  const addGoal = useCallback(
    async (payload: GoalCreatePayload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await createGoalRequest(apiClient, payload);
        await loadGoals();
        return res;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create goal");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, loadGoals],
  );

  const toggleGoal = useCallback(
    async (goal: GoalRecord) => {
      // Optimistically update UI immediately
      setGoals((prev) =>
        prev.map((item) =>
          String(item.id) === String(goal.id)
            ? { ...item, completed: !item.completed }
            : item,
        ),
      );
      try {
        // console.log("OLD:", goal);
        await toggleGoalCompletionRequest(apiClient, goal);
        // console.log(goal);
      } catch (err) {
        // Revert on failure
        await loadGoals();
        setError(err instanceof Error ? err.message : "Failed to update goal");
      }
    },
    [apiClient, loadGoals],
  );

  return {
    goals,
    isLoading,
    isSubmitting,
    error,
    refreshGoals: loadGoals,
    addGoal,
    toggleGoal,
  };
}
