import React, { useState } from "react";
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { useGoals } from "@/features/goals/hooks/use-goals";
import type { GoalRecord } from "@/features/goals/types";
import { useStartSession } from "@/features/session/session-context";
import { useAppTheme } from "@/theme/theme";
import { useProjects } from "../hooks/use-projects";

export function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useAppTheme();

  const {
    projects,
    isLoading: isLoadingProjects,
    isSubmitting: isUpdatingProject,
    refreshProjects,
    editProject,
  } = useProjects();

  const {
    goals,
    isLoading: isLoadingGoals,
    isSubmitting: isAddingGoal,
    error: goalError,
    refreshGoals,
    addGoal,
    toggleGoal,
  } = useGoals();

  const { isRunning, startSession } = useStartSession();

  const project = projects.find((p) => String(p.id) === String(id));
  const projectGoals = goals.filter((g) => String(g.proj_id) === String(id));

  const totalGoals = projectGoals.length;
  const completedGoals = projectGoals.filter((g) => g.completed).length;
  const progressPercent =
    totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  // Add Goal state
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [addGoalError, setAddGoalError] = useState<string | null>(null);

  // Edit Project modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const handleAddGoal = async () => {
    const trimmed = newGoalTitle.trim();
    if (!trimmed) {
      setAddGoalError("Goal title is required");
      return;
    }
    if (!id) return;

    setAddGoalError(null);
    const created = await addGoal({
      proj_id: String(id),
      title: trimmed,
    });

    if (created) {
      setNewGoalTitle("");
    }
  };

  const openEditProject = () => {
    if (!project) return;
    setEditName(project.name);
    setEditDesc(project.desc ?? "");
    setIsEditModalOpen(true);
  };

  const handleSaveProject = async () => {
    if (!project || !editName.trim()) return;
    const updated = await editProject(project.id, {
      name: editName.trim(),
      description: editDesc.trim(),
    });
    if (updated) {
      setIsEditModalOpen(false);
    }
  };

  const handleStartTrackingGoal = async (goal: GoalRecord) => {
    if (isRunning) {
      router.push("/session");
      return;
    }
    await startSession(goal.id);
    router.push("/");
  };

  return (
    <Screen className="flex-1">
      <ScrollView
        contentContainerClassName="p-5 pb-12 gap-5"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isLoadingProjects || isLoadingGoals}
            onRefresh={() =>
              void Promise.all([refreshProjects(), refreshGoals()])
            }
          />
        }
      >
        {/* Top Navigation Bar */}
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-full border border-border bg-bg-light"
          >
            <Icon name="arrowBack" size={20} color={theme.text} />
          </Pressable>

          {project && (
            <Pressable
              onPress={openEditProject}
              className="rounded-full border border-border bg-bg-light px-4 py-2"
            >
              <Text className="text-sm font-semibold text-text">
                Edit Project
              </Text>
            </Pressable>
          )}
        </View>

        {/* Project Overview & Progress Card */}
        <Card className="gap-3">
          <Text className="text-2xl font-bold text-text">
            {project?.name ?? "Loading project..."}
          </Text>
          {project?.desc ? (
            <Text className="text-sm text-text-muted">{project.desc}</Text>
          ) : null}

          <View className="gap-1.5 pt-2">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-text">
                Goal Completion
              </Text>
              <Text className="text-sm font-bold text-primary tabular-nums">
                {completedGoals}/{totalGoals} ({progressPercent}%)
              </Text>
            </View>

            <View className="h-2.5 w-full overflow-hidden rounded-full bg-border-muted">
              <View
                className="h-full rounded-full bg-primary"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          </View>
        </Card>

        {/* Add New Goal Card */}
        <Card className="gap-3">
          <Text className="text-lg font-bold text-text">Add a Goal</Text>

          <TextInput
            value={newGoalTitle}
            onChangeText={setNewGoalTitle}
            placeholder="Goal title (e.g., Implement API auth)"
            placeholderTextColor={theme.textMuted}
            editable={!isAddingGoal}
            className="h-12 rounded-xl border border-border px-3.5 text-base text-text"
          />

          {(addGoalError || goalError) && (
            <Text className="text-sm font-medium text-warning">
              {addGoalError ?? goalError}
            </Text>
          )}

          <Button
            label={isAddingGoal ? "Adding..." : "Add Goal to Project"}
            onPress={() => void handleAddGoal()}
            disabled={isAddingGoal}
          />
        </Card>

        {/* Project Goals List */}
        <View className="gap-3">
          <Text className="text-lg font-bold text-text">
            Project Goals ({totalGoals})
          </Text>

          {projectGoals.length === 0 ? (
            <Card>
              <Text className="text-text-muted">
                No goals added to this project yet. Add one above to get
                started.
              </Text>
            </Card>
          ) : (
            projectGoals.map((goal) => (
              <Card
                key={String(goal.id)}
                className="flex-row items-center gap-3"
              >
                {/* Completion Checkbox */}
                <Pressable
                  onPress={() => void toggleGoal(goal)}
                  hitSlop={8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: Boolean(goal.completed) }}
                  className={`h-7 w-7 items-center justify-center rounded-full border ${
                    goal.completed
                      ? "border-primary bg-primary"
                      : "border-border bg-bg-light"
                  }`}
                >
                  {goal.completed && (
                    <Icon name="check" size={16} color={theme.bgLight} />
                  )}
                </Pressable>

                {/* Goal Title & Description */}
                <Pressable
                  onPress={() => void toggleGoal(goal)}
                  className="flex-1 gap-0.5"
                >
                  <Text
                    className={`text-base font-semibold ${
                      goal.completed
                        ? "text-text-muted line-through"
                        : "text-text"
                    }`}
                  >
                    {goal.title}
                  </Text>
                  {goal.desc ? (
                    <Text className="text-xs text-text-muted">{goal.desc}</Text>
                  ) : null}
                </Pressable>

                {/* Quick Start Session Button */}
                {!goal.completed && (
                  <Pressable
                    onPress={() => void handleStartTrackingGoal(goal)}
                    hitSlop={8}
                    accessibilityLabel={`Start session for ${goal.title}`}
                    className="h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-light"
                  >
                    <Icon name="play" size={16} color={theme.primary} />
                  </Pressable>
                )}
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      {/* Edit Project Modal */}
      <Modal
        visible={isEditModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditModalOpen(false)}
      >
        <View className="flex-1 justify-center bg-black/60 p-5">
          <Card className="gap-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-text">Edit Project</Text>
              <Pressable onPress={() => setIsEditModalOpen(false)} hitSlop={10}>
                <Icon name="close" size={22} color={theme.textMuted} />
              </Pressable>
            </View>

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Project name"
              placeholderTextColor={theme.textMuted}
              editable={!isUpdatingProject}
              className="h-12 rounded-xl border border-border px-3.5 text-base text-text"
            />

            <TextInput
              value={editDesc}
              onChangeText={setEditDesc}
              placeholder="Description"
              placeholderTextColor={theme.textMuted}
              multiline
              editable={!isUpdatingProject}
              className="min-h-[88px] rounded-xl border border-border p-3.5 text-base text-text"
            />

            <Button
              label={isUpdatingProject ? "Saving..." : "Save Changes"}
              onPress={() => void handleSaveProject()}
              disabled={isUpdatingProject}
            />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}
