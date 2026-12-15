import MovieCard from "@/features/movies/components/MovieCard";
import { useMovies } from "@/features/movies/hooks/useMovies";
import { useWatchlist } from "@/features/watchlist/hooks/useWatchlist";
import { Link, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, FlatList, Text } from "react-native";

export default function MoviesScreen() {
  const { movies, hasError } = useMovies();
  const {
    watchlist,
    getWatchlist,
    hasLoaded: hasWatchlistLoaded,
    hasError: hasWatchlistError,
    addToWatchlist,
    removeFromWatchlist,
  } = useWatchlist();

  useFocusEffect(
    useCallback(() => {
      void getWatchlist();
    }, [getWatchlist]),
  );

  if (hasError) {
    return (
      <>
        <Text>Filmene kunne ikke hentes.</Text>
        <Link href="/login">Log ind</Link>
      </>
    );
  }
  // Spinner kun første gang. Når watchlisten hentes igen ved fokus, bliver listen stående.
  if (!movies || !hasWatchlistLoaded) {
    return <ActivityIndicator accessibilityLabel="Henter film" />;
  }

  return (
    <FlatList
      data={movies}
      numColumns={2}
      keyExtractor={(item) => item.movie_pk}
      contentContainerStyle={{
        paddingHorizontal: 10,
        paddingVertical: 16,
        gap: 12,
      }}
      ListHeaderComponent={
        hasWatchlistError ? (
          <Text>Watchlist-status kunne ikke hentes. Prøv at logge ind igen.</Text>
        ) : null
      }
      ListEmptyComponent={<Text>Der er ingen film endnu.</Text>}
      renderItem={({ item }) => (
        <MovieCard
          movie={item}
          isSaved={watchlist.some(
            (watchlistItem) => watchlistItem.movie_fk === item.movie_pk,
          )}
          canToggleSaved={hasWatchlistLoaded && !hasWatchlistError}
          onAdd={addToWatchlist}
          onRemove={removeFromWatchlist}
        />
      )}
    />
  );
}
