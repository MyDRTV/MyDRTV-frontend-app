import { Stack } from "expo-router";

//Stacken gør det muligt at åbne filmdetaljer oven på bundmenuen og gå tilbage igen.
export default function RootLayout() {
  return (
    // headerBackTitle: ellers viser iOS navnet på forrige skærm, "(tabs)", ved tilbage-pilen.
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* Login og signup har deres egen stack i (auth)/_layout.tsx. Man kan ikke swipe tilbage til fanerne. */}
      <Stack.Screen name="(auth)" options={{ headerShown: false, gestureEnabled: false }} />
    </Stack>
  );
}
