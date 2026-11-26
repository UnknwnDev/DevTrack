import { Card } from "@/components/ui/card";
import { Text, View } from "react-native";
import { getActivity } from "../activity.services";
import { useApiClient } from "@/lib/api/api";
import { useEffect, useMemo, useState } from "react";
import { getProjectColor, hexToRgba } from "@/features/projects/types";
import { useAppTheme } from "@/theme/theme";

interface CardProp {
  id: string;
}

export default function ActivityCard({ id }: CardProp) {
  const apiClient = useApiClient();
  const { theme } = useAppTheme();

  const [goalTitle, setGoalTitle] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectId, setProjectId] = useState<string | number | null>(null);
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadActivity() {
      try {
        const data = await getActivity(apiClient, id);
        if (cancelled) return;

        setGoalTitle(data.goalTitle);
        setProjectTitle(data.projectTitle);
        setProjectId(data.proj_id ?? null);
        setTime(data.time);
        setDuration(data.duration);
      } catch (error) {
        console.error("ActivityCard: Failed to load activity:", error);
      }
    }

    void loadActivity();

    return () => {
      cancelled = true;
    };
  }, [apiClient, id]);

  const barColor = useMemo(
    () => getProjectColor(projectId, theme.primary),
    [projectId, theme.primary],
  );

  return (
    <Card className="flex-row items-center justify-between gap-5 py-4 my-1.5">
      <Text className="w-20 -mr-4 text-text-muted tabular-nums">{time}</Text>

      {/* Light Bar */}
      <View
        className="h-12 w-1 flex-shrink-0 rounded-full"
        style={{
          backgroundColor: barColor,
          boxShadow: `0px 0px 4px 4px ${hexToRgba(barColor, 0.35)}`,
        }}
      />

      <View className="flex-1">
        <Text className="text-text text-lg font-semibold">{goalTitle}</Text>
        <Text className="text-text-muted">{projectTitle}</Text>
      </View>

      <Text className="text-text-muted">{duration}</Text>
    </Card>
  );
}
