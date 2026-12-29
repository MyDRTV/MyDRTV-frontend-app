import { watchlistService } from "@/features/watchlist/services/watchlistService";
import type { WatchlistItem } from "@/features/watchlist/types/watchlistTypes";
import { api } from "@/services/api/client";

jest.mock("@/services/api/client", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

const item: WatchlistItem = {
  user_fk: "user-1",
  movie_fk: "movie-1",
  watchlist_added_at: "2026-01-01T00:00:00.000Z",
  movie: {
    movie_pk: "movie-1",
    movie_title: "Test movie",
    movie_description: "",
    movie_release_year: "2020",
    movie_poster_url: "",
    genres: [],
  },
};

describe("watchlistService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the current watchlist", async () => {
    mockedApi.get.mockResolvedValueOnce({ data: [item] } as never);

    await expect(watchlistService.getWatchlist()).resolves.toEqual([item]);
    expect(mockedApi.get).toHaveBeenCalledWith("/watchlist");
  });

  it("adds a movie using the backend's moviePk field", async () => {
    mockedApi.post.mockResolvedValueOnce({ data: item } as never);

    await expect(watchlistService.addToWatchlist("movie-1")).resolves.toEqual(
      item,
    );
    expect(mockedApi.post).toHaveBeenCalledWith("/watchlist", {
      moviePk: "movie-1",
    });
  });

  it("removes a movie by ID", async () => {
    await watchlistService.removeFromWatchlist("movie-1");

    expect(mockedApi.delete).toHaveBeenCalledWith("/watchlist/movie-1");
  });
});
