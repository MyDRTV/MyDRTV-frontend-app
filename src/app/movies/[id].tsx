import { useLocalSearchParams } from "expo-router";

import MovieDetails from "@/features/movies/components/MovieDetails";

// Singleview-route: læser id'et fra URL'en og lader MovieDetails hente og vise filmen (som page.tsx på web).
export default function MovieScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <MovieDetails id={id} />;
}
