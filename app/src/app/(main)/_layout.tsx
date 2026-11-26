import { Stack } from "expo-router";
import { SessionTimerProvider } from "@/features/session/session-context";

export default function MainLayout() {
  return (
    <SessionTimerProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="session"
          options={{
            presentation: "modal",
            animation: "slide_from_bottom",
          }}
        />
      </Stack>
    </SessionTimerProvider>
  );
}
