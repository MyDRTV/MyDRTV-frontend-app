export type Movie = {
  movie_pk: string;
  movie_title: string;
  movie_description: string | null;
  movie_release_year: string;
  movie_poster_url: string | null;
  genres?: { genre_pk: string; genre_name: string }[] | null;
  averageRating: number | null;
};
