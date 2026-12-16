import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import MovieCard from "@/features/movies/components/MovieCard";
import { useWatchlist } from "@/features/watchlist/hooks/useWatchlist";
import { ActivityIndicator, FlatList, Text } from "react-native";

export default function WatchlistScreen() {
  const {
    watchlist,
    hasError,
    getWatchlist,
    hasLoaded,
    removeFromWatchlist,
  } = useWatchlist();

  useFocusEffect(
    useCallback(() => {
      void getWatchlist();
    }, [getWatchlist]),
  );

  if (hasError) {
    return <Text>Watchlisten kunne ikke hentes.</Text>;
  }
  // Spinner kun første gang. Når watchlisten hentes igen ved fokus, bliver listen stående.
  if (!hasLoaded) return <ActivityIndicator accessibilityLabel="Henter film" />;

  return (
    <FlatList
      data={watchlist}
      numColumns={2}
      keyExtractor={(item) => item.movie_fk}
      contentContainerStyle={{
        paddingHorizontal: 10,
        paddingVertical: 16,
        gap: 12,
      }}
      ListEmptyComponent={<Text>Der er ingen film endnu.</Text>}
      renderItem={({ item }) => (
        <MovieCard
          movie={item.movie}
          isSaved
          onRemove={removeFromWatchlist}
        />
      )}
    />
  );
}
