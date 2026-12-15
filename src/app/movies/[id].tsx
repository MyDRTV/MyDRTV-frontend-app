import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import BottomMenu from "@/components/BottomMenu";
import MovieDetails from "@/features/movies/components/MovieDetails";

// Singleview-route: læser id'et fra URL'en og lader MovieDetails hente og vise filmen (som page.tsx på web).
// Singleview ligger uden for (tabs), så den får BottomMenu i stedet for tab-baren.
export default function MovieScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <MovieDetails id={id} />
      </View>
      <BottomMenu />
    </View>
  );
}
