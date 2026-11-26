import { useCallback, useEffect, useMemo, useState } from "react";
import { useApiClient } from "@/lib/api/api";
import {
  createProjectRequest,
  fetchProjectsRequest,
  updateProjectRequest,
} from "../projects.services";
import type { ProjectPayload, ProjectRecord } from "../types";

export function useProjects() {
  const apiClient = useApiClient();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchProjectsRequest(apiClient);
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(
    async (payload: ProjectPayload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await createProjectRequest(apiClient, payload);
        await loadProjects();
        return res;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not create project",
        );
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, loadProjects],
  );

  const editProject = useCallback(
    async (id: number | string, payload: ProjectPayload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await updateProjectRequest(apiClient, id, payload);
        await loadProjects();
        return res;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not update project",
        );
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, loadProjects],
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return projects;

    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        (project.desc?.toLowerCase().includes(query) ?? false),
    );
  }, [projects, searchQuery]);

  return {
    projects,
    filteredProjects,
    totalCount: projects.length,
    isLoading,
    isSubmitting,
    error,
    searchQuery,
    setSearchQuery,
    refreshProjects: loadProjects,
    createProject,
    editProject,
  };
}
