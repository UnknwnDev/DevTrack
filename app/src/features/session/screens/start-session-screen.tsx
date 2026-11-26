import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { useGoals } from "@/features/goals/hooks/use-goals";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useAppTheme } from "@/theme/theme";
import { useStartSession } from "../session-context";

function formatDuration(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

export function StartSessionScreen() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const { goals, isLoading: isLoadingGoals } = useGoals();
  const { projects } = useProjects();
  const {
    session,
    isRunning,
    isPaused,
    elapsedSeconds,
    isSubmitting,
    error,
    createdActivityId,
    startSession,
    togglePause,
    finishSession,
    discardSession,
  } = useStartSession();

  const [selectedGoalId, setSelectedGoalId] = useState<number | string | null>(
    session?.goalId ?? null,
  );

  useEffect(() => {
    if (session?.goalId != null && selectedGoalId === null) {
      setSelectedGoalId(session.goalId);
    }
  }, [session?.goalId, selectedGoalId]);

  const getProjectName = (projectId?: number | string | null) => {
    if (projectId == null) return null;
    return (
      projects.find((p) => String(p.id) === String(projectId))?.name ?? null
    );
  };

  const handleStart = () => {
    void startSession(selectedGoalId);
  };

  const handleFinish = async () => {
    const saved = await finishSession(selectedGoalId);
    if (saved) {
      router.back();
    }
  };

  return (
    <Screen className="flex-1 justify-center p-5">
      <Card className="gap-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Icon
              name={isRunning ? (isPaused ? "pause" : "play") : "add"}
              size={24}
              color={theme.primary}
            />
            <Text className="text-xl font-bold text-text">
              {isRunning
                ? isPaused
                  ? "Session Paused"
                  : "Session Active"
                : "New Activity Session"}
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityLabel="Close session modal"
          >
            <Icon name="close" size={22} color={theme.textMuted} />
          </Pressable>
        </View>

        <Text
          className="text-4xl font-bold tabular-nums"
          style={{ color: theme.primary }}
        >
          {formatDuration(elapsedSeconds)}
        </Text>

        {/* Goal Picker */}
        <View className="gap-2">
          <Text className="text-sm font-medium text-text-muted">Goal</Text>

          {isLoadingGoals ? (
            <Text className="text-sm text-text-muted">Loading goals...</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
            >
              <Pressable
                onPress={() => setSelectedGoalId(null)}
                disabled={isSubmitting}
                className={`rounded-2xl border px-3.5 py-2 justify-center ${
                  selectedGoalId === null
                    ? "border-primary bg-primary"
                    : "border-border bg-bg-light"
                }`}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{
                    color:
                      selectedGoalId === null ? theme.bgLight : theme.textMuted,
                  }}
                >
                  No Goal
                </Text>
              </Pressable>

              {goals.map((goal) => {
                const isSelected =
                  selectedGoalId !== null &&
                  String(selectedGoalId) === String(goal.id);
                const parentProjectName = getProjectName(goal.proj_id);

                return !goal.completed ? (
                  <Pressable
                    key={String(goal.id)}
                    onPress={() => setSelectedGoalId(goal.id)}
                    disabled={isSubmitting}
                    className={`rounded-2xl border px-3.5 py-2 ${
                      isSelected
                        ? "border-primary bg-primary"
                        : "border-border bg-bg-light"
                    }`}
                  >
                    <Text
                      className="text-sm font-semibold"
                      style={{
                        color: isSelected ? theme.bgLight : theme.text,
                      }}
                    >
                      {goal.title}
                    </Text>
                    {parentProjectName ? (
                      <Text
                        className="text-xs"
                        style={{
                          color: isSelected ? theme.bgLight : theme.textMuted,
                        }}
                      >
                        {parentProjectName}
                      </Text>
                    ) : null}
                  </Pressable>
                ) : null;
              })}
            </ScrollView>
          )}
        </View>

        {createdActivityId !== null && !isRunning && (
          <View className="flex-row items-center gap-2 rounded-xl border border-border p-3">
            <Icon name="checkCircle" size={18} color={theme.primary} />
            <Text className="flex-1 text-sm font-medium text-text">
              Session saved (Activity #{String(createdActivityId)})
            </Text>
          </View>
        )}

        {error && (
          <View className="flex-row items-center gap-2 rounded-xl border border-destructive p-3">
            <Icon name="alert" size={18} color={theme.danger ?? "#ef4444"} />
            <Text className="flex-1 text-sm font-medium text-destructive">
              {error}
            </Text>
          </View>
        )}

        <View className="mt-1 gap-2">
          {!isRunning ? (
            <Button
              label="Start Session"
              onPress={handleStart}
              disabled={isSubmitting}
            />
          ) : (
            <>
              <Button
                label={isPaused ? "Resume Session" : "Pause Session"}
                onPress={() => void togglePause()}
                disabled={isSubmitting}
              />
              <Button
                label={isSubmitting ? "Saving..." : "Finish & Save"}
                onPress={() => void handleFinish()}
                disabled={isSubmitting}
              />
              <Button
                label="Discard"
                onPress={() => void discardSession()}
                disabled={isSubmitting}
              />
            </>
          )}
        </View>
      </Card>
    </Screen>
  );
}
