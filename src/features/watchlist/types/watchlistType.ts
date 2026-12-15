import type { Movie } from "../../movies/types/movieTypes";

export type WatchlistItem = {
  user_fk: string;
  movie_fk: string;
  watchlist_added_at: string;
  movie: Movie;
};

export type CreateWatchlist = {
  movie_fk: string;
};
