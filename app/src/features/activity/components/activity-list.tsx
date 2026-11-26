import { Button } from "@/components/ui/button";
import { Text, View } from "react-native";
import ActivityCard from "./activity-card";
import { useApiClient } from "@/lib/api/api";
import { useEffect, useState } from "react";
import { getActivitiesID } from "../activity.services";
import { useStartSession } from "@/features/session/session-context";
import { router } from "expo-router";

interface ListProps {
  date: Date;
  refreshToken?: string | number;
}

export default function ActivityList({ date, refreshToken = 0 }: ListProps) {
  const apiClient = useApiClient();
  const { refreshTick } = useStartSession();
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadIDs() {
      try {
        const result = await getActivitiesID(apiClient, date);
        if (!cancelled) {
          setIds(Array.from(new Set(result)));
        }
      } catch (error) {
        console.error("ActivityList: Failed to load activities:", error);
        if (!cancelled) setIds([]);
      }
    }

    void loadIDs();

    return () => {
      cancelled = true;
    };
  }, [apiClient, date, refreshTick, refreshToken]);

  return (
    <View>
      <View className="flex-row justify-between">
        <Text className="text-text-muted text-lg">TODAY'S ACTIVITY</Text>
        <Button
          textClassName="text-primary"
          label="See all"
          variant="ghost"
          onPress={() => router.push("/activities")}
        />
      </View>
      {ids.length > 0
        ? ids.map((id) => <ActivityCard key={id} id={id} />)
        : null}
    </View>
  );
}
