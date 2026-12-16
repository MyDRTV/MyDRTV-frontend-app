export type Genre = {
  genre_pk: string;
  genre_name: string;
};

export type Movie = {
  movie_pk: string;
  movie_title: string;
  movie_description: string;
  movie_release_year: string;
  movie_poster_url: string;
  genres: Genre[];

  // Gennemsnitlig rating fra backend
  // Null betyder, at filmen endnu ikke har ratings.
  // Mangler på film fra /watchlist; watchlistService fletter den ind fra /movies.
  averageRating?: number | null;
};

export type MovieDetailsResult =
  | {
      status: "found";
      movie: Movie;
    }
  | {
      status: "not-found";
    }
  | {
      status: "unauthorized";
    }
  | {
      status: "error";
    };
