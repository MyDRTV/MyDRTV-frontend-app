import { movieService } from "@/features/movies/services/movieService";
import { api } from "@/services/api/client";
import { WatchlistItem } from "@/features/watchlist/types/watchlistTypes";

export const watchlistService = {
  // Hent brugerens watchlist
  // /watchlist sender filmene uden gennemsnitlig rating, så den hentes fra /movies
  // og flettes ind. Fejler /movies, vises watchlisten stadig, bare uden rating.
  getWatchlist: async (): Promise<WatchlistItem[]> => {
    const [response, movies] = await Promise.all([
      api.get<WatchlistItem[]>("/watchlist"),
      movieService.getMovies().catch(() => []),
    ]);

    const ratings = new Map(
      movies.map((movie) => [movie.movie_pk, movie.averageRating]),
    );

    return response.data.map((item) => ({
      ...item,
      movie: { ...item.movie, averageRating: ratings.get(item.movie_fk) },
    }));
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
