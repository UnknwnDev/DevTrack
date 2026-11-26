import { View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { useAppTheme } from "@/theme/theme";
import { CustomTabBar } from "@/components/ui/tab-bar";
import { Icon } from "@/components/ui/icon";

export default function TabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused, size }) => (
            <View className="w-14 h-14 rounded-full items-center justify-center bg-primary">
              <Icon name="home" size={size} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="start-session-trigger"
        options={{
          title: "Session",
          tabBarIcon: ({ color, focused, size }) => (
            <View className="w-16 h-16 rounded-full items-center justify-center bg-secondary">
              <Icon name="add" size={size + 15} />
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push("/session");
          },
        }}
      />

      <Tabs.Screen
        name="projects"
        options={{
          title: "Projects",
          tabBarIcon: ({ color, focused, size }) => (
            <View className="w-14 h-14 rounded-full items-center justify-center bg-primary">
              <Icon name="folder" size={size} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
