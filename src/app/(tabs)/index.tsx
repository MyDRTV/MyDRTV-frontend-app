import { isAxiosError } from "axios";
import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Text } from "react-native";

import { movieService } from "@/features/movies/services/movieService";
import type { Movie } from "@/features/movies/types/movieTypes";

import MovieCard from "@/components/movies/MovieCard";

export default function MoviesScreen() {
  const [movies, setMovies] = useState<Movie[]>();

  const [hasError, setHasError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setHasError(false);

      movieService
        .getMovies()
        .then((result) => {
          if (active) setMovies(result);
        })
        .catch((error: unknown) => {
          if (isAxiosError(error)) {
            console.warn("Film-API", error.response?.status ?? error.message);
          } else {
            console.warn("Film-API", error);
          }

          if (active) setHasError(true);
        });
      return () => {
        active = false;
      };
    }, []),
  );
  if (hasError) {
    return (
      <>
        <Text>Filmene kunne ikke hentes.</Text>
        <Link href="/login">Log ind</Link>
      </>
    );
  }
  if (!movies) return <ActivityIndicator accessibilityLabel="Henter film" />;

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
      ListEmptyComponent={<Text>Der er ingen film endnu.</Text>}
      renderItem={({ item }) => <MovieCard movie={item} />}
    />
  );
}
