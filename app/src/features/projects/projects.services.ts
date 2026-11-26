import type {
  ProjectMutationResponse,
  ProjectPayload,
  ProjectRecord,
  ProjectsListResponse,
} from "./types";

import { ApiClient } from "@/lib/api/types";

export async function fetchProjectsRequest(
  apiClient: ApiClient,
): Promise<ProjectRecord[]> {
  const data = await apiClient<ProjectsListResponse>("/projects");
  return data.projects ?? [];
}

export async function createProjectRequest(
  apiClient: ApiClient,
  payload: ProjectPayload,
): Promise<ProjectMutationResponse> {
  return apiClient<ProjectMutationResponse>("/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function updateProjectRequest(
  apiClient: ApiClient,
  id: number | string,
  payload: ProjectPayload,
): Promise<ProjectMutationResponse> {
  return apiClient<ProjectMutationResponse>(`/projects/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
