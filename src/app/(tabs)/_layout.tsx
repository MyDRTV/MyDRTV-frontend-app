import { Tabs } from "expo-router";

import BottomMenu from "@/components/BottomMenu";

// tabBar: fanerne bruger vores egen BottomMenu, så det er samme menu som på singleview.
// goToTab finder fanen ud fra dens navn og skifter til den med Tabs' egen navigateToTab.
export default function TabLayout() {
  return (
    <Tabs
      tabBar={({ state, navigateToTab }) => (
        <BottomMenu
          goToTab={(name) => {
            const route = state.routes.find((tab) => tab.name === name);
            if (route) navigateToTab(route.key);
          }}
        />
      )}
    >
      <Tabs.Screen name="index" options={{ title: "Movies" }} />
      <Tabs.Screen name="watchlist" options={{ title: "My watchlist" }} />
      <Tabs.Screen name="profile" options={{ title: "My profile" }} />
    </Tabs>
  );
}
