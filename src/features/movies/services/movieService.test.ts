import { AxiosError, type AxiosResponse } from "axios";

import { movieService } from "@/features/movies/services/movieService";
import type {
  Movie,
  PaginatedMovies,
} from "@/features/movies/types/movieTypes";
import { api } from "@/services/api/client";

jest.mock("@/services/api/client", () => ({
  api: { get: jest.fn() },
}));

const mockedApi = jest.mocked(api);

const movies: Movie[] = [
  {
    movie_pk: "movie-1",
    movie_title: "A & B",
    movie_description: "Description",
    movie_release_year: "2020",
    movie_poster_url: "",
    genres: [
      { genre_pk: "genre-2", genre_name: "Drama" },
      { genre_pk: "genre-1", genre_name: "Action" },
    ],
  },
  {
    movie_pk: "movie-2",
    movie_title: "Another film",
    movie_description: "",
    movie_release_year: "2021",
    movie_poster_url: "",
    genres: [{ genre_pk: "genre-2", genre_name: "Drama" }],
  },
];

describe("movieService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("unwraps paginated movie responses", async () => {
    const response: PaginatedMovies = {
      data: movies,
      total: 2,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
    mockedApi.get.mockResolvedValueOnce({ data: response } as never);

    await expect(movieService.getMovies()).resolves.toEqual(movies);
    expect(mockedApi.get).toHaveBeenCalledWith("/movies");
  });

  it("encodes a title before searching", async () => {
    mockedApi.get.mockResolvedValueOnce({ data: [movies[0]] } as never);

    await expect(movieService.searchMovieByTitle("A & B")).resolves.toEqual([
      movies[0],
    ]);
    expect(mockedApi.get).toHaveBeenCalledWith(
      "/movies/search-by-title/A%20%26%20B",
    );
  });

  it("deduplicates and sorts genres from loaded movies", async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: { data: movies, total: 2, page: 1, limit: 20, totalPages: 1 },
    } as never);

    await expect(movieService.getGenres()).resolves.toEqual([
      { genre_pk: "genre-1", genre_name: "Action" },
      { genre_pk: "genre-2", genre_name: "Drama" },
    ]);
  });

  it("returns an empty search result when the API responds with 404", async () => {
    const error = new AxiosError("Not found");
    error.response = { status: 404 } as AxiosResponse;
    mockedApi.get.mockRejectedValueOnce(error);

    await expect(movieService.searchMovieByTitle("Missing")).resolves.toEqual(
      [],
    );
  });
});
