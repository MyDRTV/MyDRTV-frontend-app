import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import MovieCard from "@/components/movies/MovieCard";
import { useWatchlist } from "@/features/watchlist/hooks/useWatchlist";
import { ActivityIndicator, FlatList, Text } from "react-native";

export default function MoviesScreen() {
  const {
    watchlist,
    hasError,
    getWatchlist,
    isLoading,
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
  if (isLoading) return <ActivityIndicator accessibilityLabel="Henter film" />;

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
