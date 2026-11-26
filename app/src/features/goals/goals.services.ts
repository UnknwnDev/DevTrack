import type {
  GoalCreatePayload,
  GoalMutationResponse,
  GoalRecord,
  GoalsListResponse,
} from "./types";
import { ApiClient } from "@/lib/api/types";

export async function fetchGoalsRequest(
  apiClient: ApiClient,
): Promise<GoalRecord[]> {
  const data = await apiClient<GoalsListResponse | GoalRecord[]>("/goals");
  const list = Array.isArray(data) ? data : (data.goals ?? []);

  return list.map((goal) => {
    const resolvedProjId = goal.proj_id ?? null;
    const isDone = goal.completed;

    return {
      ...goal,
      proj_id: resolvedProjId,
      title: goal.title ?? `Goal #${goal.id}`,
      completed: isDone,
    };
  });
}

export async function createGoalRequest(
  apiClient: ApiClient,
  payload: GoalCreatePayload,
): Promise<GoalMutationResponse> {
  return apiClient<GoalMutationResponse>("/goals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      proj_id: payload.proj_id,
      title: payload.title,
      name: payload.title,
    }),
  });
}

export async function toggleGoalCompletionRequest(
  apiClient: ApiClient,
  goal: GoalRecord,
): Promise<GoalMutationResponse> {
  return apiClient<GoalMutationResponse>(`/goals/${goal.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: goal.title ?? "",
      completed: !goal.completed,
    }),
  });
}
