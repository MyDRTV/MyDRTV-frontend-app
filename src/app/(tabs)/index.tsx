import MovieCard from "@/features/movies/components/MovieCard";
import GenreDropdown from "@/features/movies/components/GenreDropdown";
import MovieSearch from "@/features/movies/components/MovieSearch";
import { useMovies } from "@/features/movies/hooks/useMovies";
import { useWatchlist } from "@/features/watchlist/hooks/useWatchlist";
import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

export default function MoviesScreen() {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const { movies, hasError } = useMovies(search, genre);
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
      // Søgning og genre ligger øverst i listen, så hele siden scroller samlet.
      // paddingHorizontal 6 + listens 10 = samme kant som filmkortene.
      ListHeaderComponent={
        <View style={{ paddingHorizontal: 6, gap: 8 }}>
          <MovieSearch onSearch={setSearch} />
          <GenreDropdown selected={genre} onSelect={setGenre} />
          {hasWatchlistError ? (
            <Text>
              Watchlist-status kunne ikke hentes. Prøv at logge ind igen.
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <Text>
          {search || genre ? "Ingen film fundet." : "Der er ingen film endnu."}
        </Text>
      }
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
