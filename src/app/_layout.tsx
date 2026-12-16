import { Stack } from "expo-router";

//Stacken gør det muligt at åbne filmdetaljer oven på bundmenuen og gå tilbage igen.
export default function RootLayout() {
  return (
    // headerBackTitle: ellers viser iOS navnet på forrige skærm, "(tabs)", ved tilbage-pilen.
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* Login og signup: ingen header med tilbage-knap, og man kan ikke swipe tilbage */}
      <Stack.Screen name="(auth)/login" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="(auth)/signup" options={{ headerShown: false, gestureEnabled: false }} />
    </Stack>
  );
}
