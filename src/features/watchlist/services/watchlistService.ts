import { api } from "@/services/api/client";
import { WatchlistItem } from "@/features/watchlist/types/watchlistTypes";

export const watchlistService = {
  // Hent brugerens watchlist
  // Backend sender hver film med genrer og gennemsnitlig rating (averageRating).
  getWatchlist: async (): Promise<WatchlistItem[]> => {
    const response = await api.get<WatchlistItem[]>("/watchlist");
    return response.data;
  },

  // Tilføj film til watchlist
  addToWatchlist: async (movieId: string): Promise<WatchlistItem> => {
    const response = await api.post<WatchlistItem>("/watchlist", {
      moviePk: movieId,
    });
    return response.data;
  },

  // Fjern film fra watchlist
  removeFromWatchlist: async (movieId: string): Promise<void> => {
    await api.delete(`/watchlist/${movieId}`);
  },
};
