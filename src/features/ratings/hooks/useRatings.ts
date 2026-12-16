import { useCallback } from "react";

import { ratingService } from "@/features/ratings/services/ratingService";
import type { CreateRating, UpdateRating } from "@/features/ratings/types/ratingsTypes";

export function useRatings() {
  const getRatingsByMovieId = useCallback(
    (movieId: string) => ratingService.getRatingsByMovieId(movieId),
    [],
  );
  const getMyRating = useCallback(
    (movieId: string) => ratingService.getMyRating(movieId),
    [],
  );

  const createRating = useCallback(
    (movieId: string, data: CreateRating) =>
      ratingService.createRating(movieId, data),
    [],
  );
  const updateRating = useCallback(
    (ratingId: string, data: UpdateRating) =>
      ratingService.updateRating(ratingId, data),
    [],
  );
  const deleteRating = useCallback(
    (ratingId: string) => ratingService.deleteRating(ratingId),
    [],
  );

  return {
    getRatingsByMovieId,
    getMyRating,
    createRating,
    updateRating,
    deleteRating,
  };
}
