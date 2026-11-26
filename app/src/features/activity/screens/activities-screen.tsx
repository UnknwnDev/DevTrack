import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { useGoals } from "@/features/goals/hooks/use-goals";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useStartSession } from "@/features/session/session-context";
import { useApiClient } from "@/lib/api/api";
import { useAppTheme } from "@/theme/theme";

export interface ActivityRecord {
  id: number | string;
  goal_id?: number | string | null;
  proj_id?: number | string | null;
  start_time: string;
  end_time: string;
}

interface ActivitiesResponse {
  message?: string;
  activities?: ActivityRecord[];
}

function formatDuration(startIso: string, endIso: string): string {
  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return "00:00:00";

  const totalSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

function formatTotalMinutes(records: ActivityRecord[]): string {
  const totalSeconds = records.reduce((acc, item) => {
    const startMs = Date.parse(item.start_time);
    const endMs = Date.parse(item.end_time);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return acc;
    return acc + Math.max(0, Math.floor((endMs - startMs) / 1000));
  }, 0);

  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function ActivitiesScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const apiClient = useApiClient();
  const { refreshTick } = useStartSession();
  const {
    projects,
    isLoading: isLoadingProjects,
    refreshProjects,
  } = useProjects();
  const { goals, isLoading: isLoadingGoals, refreshGoals } = useGoals();

  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");

  const loadActivities = useCallback(async () => {
    setIsLoadingActivities(true);
    setError(null);
    try {
      const data = await apiClient<ActivitiesResponse | ActivityRecord[]>(
        "/activities",
      );
      const list = Array.isArray(data) ? data : (data.activities ?? []);
      setActivities(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load activities",
      );
    } finally {
      setIsLoadingActivities(false);
    }
  }, [apiClient]);

  const reloadAll = useCallback(async () => {
    await Promise.all([loadActivities(), refreshProjects(), refreshGoals()]);
  }, [loadActivities, refreshProjects, refreshGoals]);

  useFocusEffect(
    useCallback(() => {
      void reloadAll();
    }, [reloadAll]),
  );

  useEffect(() => {
    if (refreshTick > 0) {
      void reloadAll();
    }
  }, [refreshTick, reloadAll]);

  const resolveProjectIdForActivity = useCallback(
    (activity: ActivityRecord): string | null => {
      if (activity.proj_id != null) {
        return String(activity.proj_id);
      }
      if (activity.goal_id != null) {
        const matchedGoal = goals.find(
          (g) => String(g.id) === String(activity.goal_id),
        );
        if (matchedGoal?.proj_id != null) {
          return String(matchedGoal.proj_id);
        }
      }
      return null;
    },
    [goals],
  );

  const filteredActivities = useMemo(() => {
    if (selectedProjectId === "all") return activities;
    if (selectedProjectId === "unassigned") {
      return activities.filter(
        (item) => resolveProjectIdForActivity(item) === null,
      );
    }
    return activities.filter(
      (item) => resolveProjectIdForActivity(item) === selectedProjectId,
    );
  }, [activities, selectedProjectId, resolveProjectIdForActivity]);

  const isRefreshing =
    isLoadingActivities || isLoadingProjects || isLoadingGoals;

  return (
    <Screen className="flex-1">
      <ScrollView
        contentContainerClassName="p-5 pb-12 gap-4"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void reloadAll()}
          />
        }
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              accessibilityLabel="Go back"
              className="h-10 w-10 items-center justify-center rounded-full border border-border bg-bg-light"
            >
              <Icon name="arrowBack" size={20} color={theme.text} />
            </Pressable>
            <View>
              <Text className="text-2xl font-bold text-text">Activities</Text>
              <Text className="text-xs text-text-muted">
                {filteredActivities.length}{" "}
                {filteredActivities.length === 1 ? "session" : "sessions"} •{" "}
                {formatTotalMinutes(filteredActivities)} total
              </Text>
            </View>
          </View>
        </View>

        {/* Project Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 py-0.5"
        >
          <Pressable
            onPress={() => setSelectedProjectId("all")}
            className={`rounded-full border px-4 py-2 ${
              selectedProjectId === "all"
                ? "border-primary bg-primary"
                : "border-border bg-bg-light"
            }`}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color: selectedProjectId === "all" ? theme.bgLight : theme.text,
              }}
            >
              All Projects
            </Text>
          </Pressable>

          {projects.map((project) => {
            const key = String(project.id);
            const active = selectedProjectId === key;

            return (
              <Pressable
                key={key}
                onPress={() => setSelectedProjectId(key)}
                className={`rounded-full border px-4 py-2 ${
                  active
                    ? "border-primary bg-primary"
                    : "border-border bg-bg-light"
                }`}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: active ? theme.bgLight : theme.text }}
                >
                  {project.name}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setSelectedProjectId("unassigned")}
            className={`rounded-full border px-4 py-2 ${
              selectedProjectId === "unassigned"
                ? "border-primary bg-primary"
                : "border-border bg-bg-light"
            }`}
          >
            <Text
              className="text-sm font-semibold"
              style={{
                color:
                  selectedProjectId === "unassigned"
                    ? theme.bgLight
                    : theme.textMuted,
              }}
            >
              General / No Project
            </Text>
          </Pressable>
        </ScrollView>

        {error && (
          <View className="flex-row items-center gap-2 rounded-xl border border-destructive p-3">
            <Icon name="alert" size={18} color={theme.danger ?? "#ef4444"} />
            <Text className="flex-1 text-sm font-medium text-destructive">
              {error}
            </Text>
          </View>
        )}

        {/* Activities List */}
        {filteredActivities.length === 0 ? (
          <Card>
            <Text className="text-text-muted">
              No activities match this filter yet.
            </Text>
          </Card>
        ) : (
          <View className="gap-3">
            {filteredActivities.map((item) => {
              const goal =
                item.goal_id != null
                  ? goals.find((g) => String(g.id) === String(item.goal_id))
                  : undefined;
              const resolvedProjId = resolveProjectIdForActivity(item);
              const project =
                resolvedProjId != null
                  ? projects.find((p) => String(p.id) === resolvedProjId)
                  : undefined;

              return (
                <Card key={String(item.id)} className="gap-1.5">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-bold text-text">
                      {project?.name ?? "General Session"}
                    </Text>
                    <Text className="text-sm font-semibold text-primary tabular-nums">
                      {formatDuration(item.start_time, item.end_time)}
                    </Text>
                  </View>

                  {goal?.title ? (
                    <Text className="text-sm text-text-muted">
                      Goal: {goal.title}
                    </Text>
                  ) : item.goal_id != null ? (
                    <Text className="text-sm text-text-muted">
                      Goal #{String(item.goal_id)}
                    </Text>
                  ) : null}

                  <Text className="text-xs text-text-muted">
                    {new Date(item.start_time).toLocaleDateString()} •{" "}
                    {new Date(item.start_time).toLocaleTimeString()} –{" "}
                    {new Date(item.end_time).toLocaleTimeString()}
                  </Text>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
