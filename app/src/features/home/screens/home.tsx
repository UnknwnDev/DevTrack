import { useCallback, useEffect, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/ui/screen";
import { useSession } from "@/features/auth/auth-session";
import TrackerCard from "@/features/session/components/tracker-card";
import StatCard from "@/features/stats/components/stat-card";
import ActivityList from "@/features/activity/components/activity-list";
import { useStartSession } from "@/features/session/session-context";
import { Button } from "@/components/ui/button";

export default function HomeScreen() {
  const { user, signOut } = useSession();
  const { refreshTick } = useStartSession();
  const [reloadCount, setReloadCount] = useState(0);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  useFocusEffect(
    useCallback(() => {
      setReloadCount((prev) => prev + 1);
    }, []),
  );

  useEffect(() => {
    if (refreshTick > 0) {
      setReloadCount((prev) => prev + 1);
    }
  }, [refreshTick]);

  const syncToken = `${refreshTick}-${reloadCount}`;

  return (
    <Screen className="">
      {/* Header */}
      <View className="flex flex-row justify-between">
        <View>
          <Text className="text-text-muted text-xl">
            {new Date().toLocaleString("en-US", { weekday: "long" })}
          </Text>
          <Text className="text-text text-3xl font-semibold">
            Welcome {user !== null ? user.name : ""}!
          </Text>
        </View>
        {/*<TouchableOpacity
          onPress={() => signOut()}
          className="w-14 h-14 mt-2 bg-secondary rounded-full shadow-md"
        />*/}
        <Button
          icon="close"
          variant="primary"
          className="w-14 h-14 mt-2 bg-primary/30 rounded-full shadow-md"
          onPress={() => signOut()}
        />
      </View>

      <TrackerCard />

      <View className="flex-row justify-center gap-4">
        <StatCard time refreshToken={syncToken} />
        <StatCard streak refreshToken={syncToken} />
      </View>

      <ActivityList date={today} refreshToken={syncToken} />
      <View className="pt-5"></View>
    </Screen>
  );
}
