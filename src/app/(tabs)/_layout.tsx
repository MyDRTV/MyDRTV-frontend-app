import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Forside" }} />
      <Tabs.Screen name="search" options={{ title: "Søgning" }} />
      <Tabs.Screen name="watchlist" options={{ title: "Min watchlist" }} />
      <Tabs.Screen name="profile" options={{ title: "Min profil" }} />
    </Tabs>
  );
}
