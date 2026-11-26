import React from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import type { GoalRecord } from "@/features/goals/types";
import { useAppTheme } from "@/theme/theme";
import type { ProjectRecord } from "../types";
import { getProjectColor } from "../types";

interface ProjectCardProps {
  project: ProjectRecord;
  goals?: GoalRecord[];
  index?: number;
  onPress?: (project: ProjectRecord) => void;
}

export function ProjectCard({
  project,
  goals = [],
  // index = 0,
  onPress,
}: ProjectCardProps) {
  const { theme } = useAppTheme();
  const accent = getProjectColor(project.id, theme.primary);

  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.completed).length;
  const progressPercent =
    totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  return (
    <Pressable onPress={() => onPress?.(project)}>
      <Card className="overflow-hidden p-0">
        <View className="flex-row items-center">
          {/* Colored Left Accent Bar */}
          <View
            className="w-1.5 self-stretch rounded-l-2xl"
            style={{ backgroundColor: accent }}
          />

          <View className="flex-1 p-4 gap-3">
            {/* Top section: Title + Description */}
            <View className="gap-1">
              <View className="flex-row items-center justify-between gap-2">
                <Text
                  numberOfLines={1}
                  className="flex-1 text-base font-bold text-text"
                >
                  {project.name}
                </Text>
                <Icon name="chevronRight" size={18} color={theme.textMuted} />
              </View>

              <Text numberOfLines={2} className="text-sm text-text-muted">
                {project.desc?.trim() ? project.desc : "No description"}
              </Text>
            </View>

            {/* Bottom section: Goals Progress Bar */}
            <View className="gap-1.5 pt-0.5">
              <View className="h-1.5 w-full overflow-hidden rounded-full bg-border-muted">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${progressPercent}%`,
                    backgroundColor: accent,
                  }}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-text-muted">
                  {totalGoals === 0
                    ? "No goals yet"
                    : `${completedGoals} of ${totalGoals} ${
                        totalGoals === 1 ? "goal" : "goals"
                      } completed`}
                </Text>
                {totalGoals > 0 && (
                  <Text className="text-xs font-semibold text-text-muted tabular-nums">
                    {progressPercent}%
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
