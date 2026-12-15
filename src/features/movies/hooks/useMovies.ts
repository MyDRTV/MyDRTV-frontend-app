import { movieService } from "@/features/movies/services/movieService";
import type { Movie } from "@/features/movies/types/movieTypes";
import { isAxiosError } from "axios";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useMovies() {
  //------------------ GET ALL MOVIES ------------------- //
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

  return { movies, hasError };
}
