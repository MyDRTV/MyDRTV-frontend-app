import { isAxiosError } from "axios";

import { api } from "../../../global/services/api/client";
import { Movie, MovieDetailsResult } from "../types/movieTypes";

export const movieService = {
  // get all movies
  getMovies: async () => {
    const response = await api.get<Movie[]>("/movies");

    return response.data;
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
      const httpStatus = isAxiosError(error) ? error.response?.status : undefined;

      if (httpStatus === 404) return { status: "not-found" };
      if (httpStatus === 401) return { status: "unauthorized" };

      console.warn("Film-API", httpStatus ?? error);
      return { status: "error" };
    }
  },
};
