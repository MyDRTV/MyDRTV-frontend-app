import { api } from "@/services/api/client";
import type {
  CreateRating,
  CreatedRating,
  MyRating,
  Ratings,
  UpdateRating,
  UpdatedRating,
} from "@/features/ratings/types/ratingsTypes";

export const ratingService = {
  // Get all ratings for a movie
  getRatingsByMovieId: async (movieId: string): Promise<Ratings[]> => {
    const response = await api.get<Ratings[]>(`/ratings/${movieId}/ratings`);

    return response.data;
  },

  // Get the current user's rating for a movie
  getMyRating: async (movieId: string): Promise<MyRating | null> => {
    const response = await api.get<MyRating | null>(
      `/ratings/${movieId}/my-rating`,
    );

    return response.data;
  },

  // Create a rating
  createRating: async (
    movieId: string,
    data: CreateRating,
  ): Promise<CreatedRating> => {
    const response = await api.post<CreatedRating>(
      `/ratings/${movieId}/ratings`,
      data,
    );

    return response.data;
  },

  // Update a rating
  updateRating: async (
    ratingId: string,
    data: UpdateRating,
  ): Promise<UpdatedRating> => {
    const response = await api.patch<UpdatedRating>(
      `/ratings/${ratingId}`,
      data,
    );

    return response.data;
  },

  // Delete a rating
  deleteRating: async (ratingId: string): Promise<void> => {
    await api.delete(`/ratings/${ratingId}`);
  },
};
