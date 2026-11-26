import type { ActivityLogRequest, ActivityLogResponse } from "./types";
import { ApiClient } from "@/lib/api/types";

export async function logActivityRequest(
  apiClient: ApiClient,
  payload: ActivityLogRequest,
): Promise<ActivityLogResponse> {
  return apiClient<ActivityLogResponse>("/activities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
