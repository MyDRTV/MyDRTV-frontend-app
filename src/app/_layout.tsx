import { Stack } from "expo-router";

//Stacken gør det muligt at åbne filmdetaljer oven på bundmenuen og gå tilbage igen.
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
