export type Genre = {
  genre_pk: string;
  genre_name: string;
};

export type Movie = {
  movie_pk: string;
  movie_title: string;
  movie_description: string | null;
  movie_release_year: string;
  movie_poster_url: string | null;
<<<<<<< HEAD
  genres: Genre[];
=======
  genres?: { genre_pk: string; genre_name: string }[] | null;
>>>>>>> create/watchlist
  averageRating: number | null;
};

// Svaret fra movieService.getMovieDetails: enten filmen, eller hvorfor den ikke kunne hentes.
export type MovieDetailsResult =
  | { status: "found"; movie: Movie }
  | { status: "not-found" | "unauthorized" | "error" };
