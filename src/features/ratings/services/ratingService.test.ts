import { ratingService } from "@/features/ratings/services/ratingService";
import { api } from "@/services/api/client";

jest.mock("@/services/api/client", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("ratingService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loads the current user's rating", async () => {
    const rating = { rating_pk: "rating-1", rating: 4 };
    mockedApi.get.mockResolvedValueOnce({ data: rating } as never);

    await expect(ratingService.getMyRating("movie-1")).resolves.toEqual(rating);
    expect(mockedApi.get).toHaveBeenCalledWith(
      "/ratings/movie-1/my-rating",
    );
  });

  it("creates a rating with the selected value", async () => {
    const created = {
      rating_pk: "rating-1",
      moviePk: "movie-1",
      userId: "user-1",
      rating: 5,
    };
    mockedApi.post.mockResolvedValueOnce({ data: created } as never);

    await expect(
      ratingService.createRating("movie-1", { rating: 5 }),
    ).resolves.toEqual(created);
    expect(mockedApi.post).toHaveBeenCalledWith(
      "/ratings/movie-1/ratings",
      { rating: 5 },
    );
  });

  it("updates and deletes a rating by its ID", async () => {
    const updated = { rating_pk: "rating-1", rating: 3 };
    mockedApi.patch.mockResolvedValueOnce({ data: updated } as never);

    await expect(
      ratingService.updateRating("rating-1", { rating: 3 }),
    ).resolves.toEqual(updated);
    await ratingService.deleteRating("rating-1");

    expect(mockedApi.patch).toHaveBeenCalledWith("/ratings/rating-1", {
      rating: 3,
    });
    expect(mockedApi.delete).toHaveBeenCalledWith("/ratings/rating-1");
  });
});
