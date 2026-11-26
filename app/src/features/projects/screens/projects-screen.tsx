import React, { useCallback, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { useGoals } from "@/features/goals/hooks/use-goals";
import { useStartSession } from "@/features/session/session-context";
import { useAppTheme } from "@/theme/theme";
import { ProjectCard } from "../components/project-card";
import { useProjects } from "../hooks/use-projects";
import type { ProjectRecord } from "../types";

export function ProjectsScreen() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const { refreshTick } = useStartSession();
  const { goals, refreshGoals } = useGoals();
  const {
    filteredProjects,
    totalCount,
    isLoading,
    isSubmitting,
    error,
    searchQuery,
    setSearchQuery,
    refreshProjects,
    createProject,
  } = useProjects();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const reloadAll = useCallback(async () => {
    await Promise.all([refreshProjects(), refreshGoals()]);
  }, [refreshProjects, refreshGoals]);

  // Reload whenever returning from Project Details screen or logging a session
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

  const openCreateModal = () => {
    setNameInput("");
    setDescriptionInput("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setFormError("Project name is required");
      return;
    }

    setFormError(null);
    const result = await createProject({
      name: trimmedName,
      description: descriptionInput.trim(),
    });

    if (result) {
      setIsModalOpen(false);
    }
  };

  const handleOpenProject = (project: ProjectRecord) => {
    router.push({
      pathname: "/projects/[id]",
      params: { id: String(project.id) },
    });
  };

  return (
    <Screen className="flex-1">
      <ScrollView
        contentContainerClassName="p-5 pb-28 gap-4"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void reloadAll()}
          />
        }
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-3xl font-bold text-text">Projects</Text>
            <Text className="text-sm text-text-muted">
              {totalCount} {totalCount === 1 ? "project" : "projects"}
            </Text>
          </View>

          <Pressable
            onPress={openCreateModal}
            accessibilityRole="button"
            accessibilityLabel="Create project"
            className="h-12 w-12 items-center justify-center rounded-full bg-primary"
          >
            <Icon name="add" size={24} color={theme.bgLight} />
          </Pressable>
        </View>

        <View className="h-12 flex-row items-center gap-2.5 rounded-full border border-border bg-bg-light px-4">
          <Icon name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search projects"
            placeholderTextColor={theme.textMuted}
            className="flex-1 text-base text-text"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <Icon name="close" size={16} color={theme.textMuted} />
            </Pressable>
          )}
        </View>

        {error && (
          <View className="flex-row items-center gap-2 rounded-xl border border-destructive p-3">
            <Icon name="alert" size={18} color={theme.danger ?? "#ef4444"} />
            <Text className="flex-1 text-sm font-medium text-destructive">
              {error}
            </Text>
          </View>
        )}

        {filteredProjects.length === 0 ? (
          <Card>
            <Text className="text-text-muted">
              {searchQuery
                ? "No matching projects found."
                : "No projects yet. Tap + to create your first project."}
            </Text>
          </Card>
        ) : (
          <View className="gap-3">
            {filteredProjects.map((project, index) => {
              const projectGoals = goals.filter(
                (g) => String(g.proj_id) === String(project.id),
              );

              return (
                <ProjectCard
                  key={String(project.id)}
                  project={project}
                  goals={projectGoals}
                  index={index}
                  onPress={handleOpenProject}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={isModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View className="flex-1 justify-center bg-black/60 p-5">
          <Card className="gap-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-text">New Project</Text>
              <Pressable
                onPress={() => setIsModalOpen(false)}
                hitSlop={10}
                accessibilityLabel="Close modal"
              >
                <Icon name="close" size={22} color={theme.textMuted} />
              </Pressable>
            </View>

            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Project name"
              placeholderTextColor={theme.textMuted}
              editable={!isSubmitting}
              className="h-12 rounded-xl border border-border px-3.5 text-base text-text"
            />

            <TextInput
              value={descriptionInput}
              onChangeText={setDescriptionInput}
              placeholder="Description"
              placeholderTextColor={theme.textMuted}
              multiline
              editable={!isSubmitting}
              className="min-h-[88px] rounded-xl border border-border p-3.5 text-base text-text"
            />

            {(formError || error) && (
              <View className="flex-row items-center gap-2 rounded-xl border border-destructive p-3">
                <Icon
                  name="alert"
                  size={18}
                  color={theme.danger ?? "#ef4444"}
                />
                <Text className="flex-1 text-sm font-medium text-destructive">
                  {formError ?? error}
                </Text>
              </View>
            )}

            <Button
              label={isSubmitting ? "Saving..." : "Create Project"}
              onPress={() => void handleSave()}
              disabled={isSubmitting}
            />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}
