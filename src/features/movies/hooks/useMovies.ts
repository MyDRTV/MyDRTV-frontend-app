import { movieService } from "@/features/movies/services/movieService";
import type { Movie } from "@/features/movies/types/movieTypes";
import { isAxiosError } from "axios";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

// ------------------ FETCH MOVIES ------------------ //

// Henter film ud fra søgning og genre:
// - søgning: søg på titel
// - søgning + genre: filtrerer søgeresultaterne på genre
// - kun genre: filtrerer film i backend
// - ingen filtre: henter alle film

async function fetchMovies(search: string, genre: string): Promise<Movie[]> {
  if (search) {
    const results = await movieService.searchMovieByTitle(search);

    if (!genre) {
      return results;
    }

    return results.filter((movie) =>
      movie.genres?.some((movieGenre) => movieGenre.genre_name === genre),
    );
  }

  if (genre) {
    return movieService.filterMovieByGenre(genre);
  }

  return movieService.getMovies();
}

// ------------------ USE MOVIES HOOK ------------------ //

export function useMovies(search = "", genre = "") {
  const [movies, setMovies] = useState<Movie[]>();
  const [hasError, setHasError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setHasError(false);

      const request = fetchMovies(search.trim(), genre);

      request
        .then((result) => {
          if (active) {
            setMovies(result);
          }
        })
        .catch((error: unknown) => {
          if (isAxiosError(error)) {
            console.warn("Movie API", error.response?.status ?? error.message);
          } else {
            console.warn("Movie API", error);
          }

          if (active) {
            setHasError(true);
          }
        });

      return () => {
        active = false;
      };
    }, [search, genre]),
  );

  return {
    movies,
    hasError,
  };
}
