import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useGoals } from "@/features/goals/hooks/use-goals";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useStartSession } from "../session-context";

interface TrackerCardProps {
  onActivityLogged?: () => void | Promise<void>;
}

function formatDuration(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((u) => String(u).padStart(2, "0")).join(":");
}

export default function TrackerCard({ onActivityLogged }: TrackerCardProps) {
  const { goals } = useGoals();
  const { projects } = useProjects();
  const {
    session,
    isRunning,
    isPaused,
    elapsedSeconds,
    isSubmitting,
    togglePause,
    finishSession,
  } = useStartSession();

  if (!isRunning) return null;

  const matchedGoal =
    session?.goalId != null
      ? goals.find((g) => String(g.id) === String(session.goalId))
      : undefined;

  const matchedProject =
    matchedGoal?.proj_id != null
      ? projects.find((p) => String(p.id) === String(matchedGoal.proj_id))
      : undefined;

  const projectLabel =
    matchedProject?.name ??
    (matchedGoal?.proj_id != null
      ? `Project #${matchedGoal.proj_id}`
      : "General");

  const headerTitle = isPaused
    ? `Tracking - ${projectLabel} (Paused)`
    : `Tracking - ${projectLabel}`;

  const goalLabel =
    matchedGoal?.title ??
    (session?.goalId != null ? `Goal #${session.goalId}` : undefined);

  const handleStop = async () => {
    const saved = await finishSession();
    if (saved) {
      await onActivityLogged?.();
    }
  };

  return (
    <Card>
      <View className="flex-row gap-2 items-center">
        <View
          className={`w-4 h-4 rounded-full ${
            isPaused ? "bg-text-muted" : "bg-primary"
          }`}
        />
        <Text className="text-text/90 text-base">{headerTitle}</Text>
      </View>

      <View className="flex-row -mb-3.5 justify-between items-center">
        <Text className="text-text text-5xl font-bold tabular-nums">
          {formatDuration(elapsedSeconds)}
        </Text>
        <View className="flex-row gap-2">
          <Button
            className="bg-border-muted border-border rounded-full justify-between w-14 h-14 m-0 px-3"
            icon={isPaused ? "play" : "pause"}
            onPress={() => void togglePause()}
            disabled={isSubmitting}
          />
          <Button
            className="bg-primary border-border rounded-full justify-between w-14 h-14 m-0 px-3"
            icon="stop"
            variant="secondary"
            onPress={() => void handleStop()}
            disabled={isSubmitting}
          />
        </View>
      </View>

      {goalLabel ? <Text className="text-text-muted">{goalLabel}</Text> : null}
    </Card>
  );
}
