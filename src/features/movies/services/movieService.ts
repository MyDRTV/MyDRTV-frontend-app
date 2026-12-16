import { isAxiosError } from "axios";
import { api } from "@/services/api/client";
import {
  Genre,
  Movie,
  MovieDetailsResult,
  PaginatedMovies,
} from "@/features/movies/types/movieTypes";

// /movies og /movies/filter-by-genre svarer med en side: { data, total, page, limit, totalPages }.
// /movies/search-by-title svarer med en ren liste. toMovies giver altid listen af film.
type MovieListResponse = Movie[] | PaginatedMovies;

function toMovies(response: MovieListResponse): Movie[] {
  return Array.isArray(response) ? response : response.data;
}

export const movieService = {
  // ------------------ GET ALL MOVIES ------------------ //

  getMovies: async (): Promise<Movie[]> => {
    const response = await api.get<MovieListResponse>("/movies");

    return toMovies(response.data);
  },

  // ------------------ SEARCH MOVIES BY TITLE ------------------ //

  searchMovieByTitle: async (title: string): Promise<Movie[]> => {
    try {
      const response = await api.get<Movie[]>(
        `/movies/search-by-title/${encodeURIComponent(title)}`,
      );

      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return [];
      }

      throw error;
    }
  },

  // ------------------ FILTER MOVIES BY GENRE ------------------ //

  filterMovieByGenre: async (genreName: string): Promise<Movie[]> => {
    try {
      const response = await api.get<MovieListResponse>(
        `/movies/filter-by-genre/${encodeURIComponent(genreName)}`,
      );

      return toMovies(response.data);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return [];
      }

      throw error;
    }
  },

  // ------------------ GET GENRES ------------------ //

  getGenres: async (): Promise<Genre[]> => {
    const movies = await movieService.getMovies();

    const genres = new Map<string, Genre>();

    movies.forEach((movie) =>
      movie.genres?.forEach((genre) => genres.set(genre.genre_pk, genre)),
    );

    return [...genres.values()].sort((a, b) =>
      a.genre_name.localeCompare(b.genre_name),
    );
  },

  // ------------------ GET MOVIE BY ID ------------------ //

  getMovieById: async (id: string): Promise<Movie> => {
    const response = await api.get<Movie>(`/movies/${id}`);

    return response.data;
  },

  // ------------------ GET MOVIE DETAILS ------------------ //

  getMovieDetails: async (id: string): Promise<MovieDetailsResult> => {
    try {
      const movie = await movieService.getMovieById(id);

      return {
        status: "found",
        movie,
      };
    } catch (error) {
      const httpStatus = isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (httpStatus === 404) {
        return { status: "not-found" };
      }

      if (httpStatus === 401) {
        return { status: "unauthorized" };
      }

      console.warn("Movie API", httpStatus ?? error);

      return { status: "error" };
    }
  },
};
