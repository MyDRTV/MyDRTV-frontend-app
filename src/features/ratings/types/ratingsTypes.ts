export type Ratings = {
  rating_pk: string;
  rating: number;
  user_fk?: string;
  movie_fk?: string;
};

export type MyRating = Pick<Ratings, "rating_pk" | "rating">;

export type CreatedRating = {
  rating_pk: string;
  moviePk: string;
  userId: string;
  rating: number;
};

export type UpdatedRating = MyRating;

export type CreateRating = {
  rating: number;
};

export type UpdateRating = {
  rating: number;
};
