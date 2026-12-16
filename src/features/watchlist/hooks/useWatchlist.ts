import { isAxiosError } from "axios";
import { useCallback, useState } from "react";

import { watchlistService } from "@/features/watchlist/services/watchlistService";
import type { WatchlistItem } from "@/features/watchlist/types/watchlistTypes";

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // --------------- ADD MOVIE TO WATCHLIST ------------------- //
  const addToWatchlist = async (movieId: string): Promise<WatchlistItem> => {
    setIsAdding(true);
    setHasError(false);

    try {
      const item = await watchlistService.addToWatchlist(movieId);
      setWatchlist((previous) =>
        previous.some((entry) => entry.movie_fk === movieId)
          ? previous
          : [...previous, item],
      );
      return item;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        console.error("Watchlist API error", {
          status: error.response?.status,
          response: error.response?.data,
          message: error.message,
        });
      } else {
        console.error("Watchlist API error", error);
      }

      setHasError(true);
      throw error;
    } finally {
      setIsAdding(false);
    }
  };

  // ---------------- GET WATCHLIST ------------------- //
  const getWatchlist = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setHasError(false);

    try {
      const items = await watchlistService.getWatchlist();
      setWatchlist(items);
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        console.error("Watchlist API error", {
          status: error.response?.status,
          response: error.response?.data,
          message: error.message,
        });
      } else {
        console.error("Watchlist API error", error);
      }

      setHasError(true);
    } finally {
      setIsLoading(false);
      setHasLoaded(true);
    }
  }, []);

  // ---------------- REMOVE MOVIE FROM WATCHLIST ------------------- //
  const removeFromWatchlist = useCallback(
    async (movieId: string): Promise<void> => {
      setIsRemoving(true);

      try {
        await watchlistService.removeFromWatchlist(movieId);
        setWatchlist((prev) =>
          prev.filter((item) => item.movie_fk !== movieId),
        );
      } catch (error: unknown) {
        if (isAxiosError(error)) {
          console.error("Watchlist API error", {
            status: error.response?.status,
            response: error.response?.data,
            message: error.message,
          });
        } else {
          console.error("Watchlist API error", error);
        }

        throw error;
      } finally {
        setIsRemoving(false);
      }
    },
    [],
  );

  return {
    addToWatchlist,
    isAdding,
    isRemoving,
    isLoading,
    hasLoaded,
    hasError,
    getWatchlist,
    watchlist,
    removeFromWatchlist,
  };
}
