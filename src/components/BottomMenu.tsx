import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// name: fanens navn i (tabs)/_layout.tsx. href: adressen, der bruges uden for fanerne.
const menuItems = [
  { name: "index", href: "/", title: "Forside" },
  { name: "watchlist", href: "/watchlist", title: "Min watchlist" },
  { name: "profile", href: "/profile", title: "Min profil" },
] as const;

// Er punktet den side, man står på? Singleview (/movies/123) hører til Forside.
function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/movies");
  return pathname === href;
}

type Props = {
  // Sendes med fra (tabs)/_layout.tsx, når menuen er tab-bar. Så skifter den fane med Tabs' egen navigation.
  goToTab?: (name: string) => void;
};

// Appens menu i bunden. Bruges som tab-bar i (tabs)/_layout.tsx og på singleview.
export default function BottomMenu({ goToTab }: Props) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  function handlePress(item: (typeof menuItems)[number]) {
    if (goToTab) {
      // I fanerne: skift fane.
      goToTab(item.name);
    } else {
      // På singleview: luk singleview og gå til fanen.
      router.dismissTo(item.href);
    }
  }

  return (
    <View style={[styles.menu, { paddingBottom: insets.bottom }]}>
      {menuItems.map((item) => {
        const active = isActive(item.href, pathname);

        return (
          <Pressable
            key={item.name}
            onPress={() => handlePress(item)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={styles.item}
          >
            <Text style={[styles.title, active && styles.active]}>{item.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#C6C6C8",
    backgroundColor: "#FFFFFF",
  },
  item: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  title: {
    color: "#8E8E93",
    fontSize: 13,
  },
  active: {
    color: "#007AFF",
  },
});
