import { Stack } from "expo-router";

// Fælles for login og signup: ingen header med tilbage-knap, og man kan ikke swipe tilbage.
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, gestureEnabled: false }} />;
}
