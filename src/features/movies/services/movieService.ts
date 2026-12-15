import { isAxiosError } from "axios";

import { api } from "../../../global/services/api/client";
import { Genre, Movie, MovieDetailsResult } from "../types/movieTypes";

export const movieService = {
  // get all movies
  getMovies: async () => {
    const response = await api.get<Movie[]>("/movies");

    return response.data;
  },

  // search movies by title. Backend svarer 404, når ingen film matcher, så det bliver til en tom liste (som på web).
  searchMovieByTitle: async (title: string): Promise<Movie[]> => {
    try {
      const response = await api.get<Movie[]>(
        `/movies/search-by-title/${encodeURIComponent(title)}`,
      );
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return [];
      throw error;
    }
  },

  // filter movies by genre. Backend svarer 404, når ingen film har genren, så det bliver til en tom liste (som på web).
  filterMovieByGenre: async (genreName: string): Promise<Movie[]> => {
    try {
      const response = await api.get<Movie[]>(
        `/movies/filter-by-genre/${encodeURIComponent(genreName)}`,
      );
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return [];
      throw error;
    }
  },

  // get genres. GET /genres er kun for admins, så genrerne samles fra filmene i stedet.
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

  // get movie by id
  getMovieById: async (id: string): Promise<Movie> => {
    const response = await api.get<Movie>(`/movies/${id}`);

    return response.data;
  },

  // get movie by id til singleview: oversætter HTTP-fejl til en status, som komponenten kan vise.
  getMovieDetails: async (id: string): Promise<MovieDetailsResult> => {
    try {
      const movie = await movieService.getMovieById(id);
      return { status: "found", movie };
    } catch (error) {
      const httpStatus = isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (httpStatus === 404) return { status: "not-found" };
      if (httpStatus === 401) return { status: "unauthorized" };

      console.warn("Film-API", httpStatus ?? error);
      return { status: "error" };
    }
  },
};
