import { movieService } from "@/features/movies/services/movieService";
import type { Movie } from "@/features/movies/types/movieTypes";
import { isAxiosError } from "axios";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

// Henter film ud fra søgning og genre:
// - søgning: søg på titel (og er der også valgt genre, frasorteres andre genrer)
// - kun genre: filtrér på genre i backend
// - ingen af dem: alle film
async function fetchMovies(search: string, genre: string): Promise<Movie[]> {
  if (search) {
    const results = await movieService.searchMovieByTitle(search);
    if (!genre) return results;
    return results.filter((movie) =>
      movie.genres?.some((movieGenre) => movieGenre.genre_name === genre),
    );
  }
  if (genre) return movieService.filterMovieByGenre(genre);
  return movieService.getMovies();
}

export function useMovies(search = "", genre = "") {
  //------------------ GET ALL MOVIES / SEARCH / FILTER ------------------- //
  const [movies, setMovies] = useState<Movie[]>();
  const [hasError, setHasError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setHasError(false);

      const request = fetchMovies(search.trim(), genre);

      request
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
    }, [search, genre]),
  );

  return { movies, hasError };
}
