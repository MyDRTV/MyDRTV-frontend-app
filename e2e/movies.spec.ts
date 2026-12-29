import { expect, test } from "./fixtures/test";
import { login } from "./helpers/auth";

test("user can search, filter, and open seeded movie details", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();
  const movies = await database.getMovies(account);
  const movie = movies[0];
  const genreName = movie.genres[0]?.genre_name;
  const excludedMovie = movies.find(
    (item) => !item.genres.some((genre) => genre.genre_name === genreName),
  );
  if (!genreName || !excludedMovie) {
    throw new Error("The Docker test database needs movies in distinct genres");
  }

  await login(page, account);
  await expect(page.getByLabel(movie.movie_title)).toBeVisible();

  const searchResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().includes("/api/mydrtv/movies/search-by-title/"),
  );
  await page.getByLabel("Search for movies").fill(movie.movie_title);
  expect((await searchResponse).status()).toBe(200);
  await expect(page.getByLabel(movie.movie_title)).toBeVisible();
  await expect(page.getByLabel(excludedMovie.movie_title)).toHaveCount(0);

  await page.getByLabel("Clear search and show all movies").click();
  await page.getByLabel("Choose genre").click();
  const filterResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().includes("/api/mydrtv/movies/filter-by-genre/"),
  );
  await page.getByRole("button", { name: genreName }).click();
  expect((await filterResponse).status()).toBe(200);
  await expect(page.getByLabel(movie.movie_title)).toBeVisible();
  await expect(page.getByLabel(excludedMovie.movie_title)).toHaveCount(0);

  const detailsResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().endsWith(`/api/mydrtv/movies/${movie.movie_pk}`),
  );
  await page.getByLabel(movie.movie_title).click();
  expect((await detailsResponse).status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: movie.movie_title }).last(),
  ).toBeVisible();
  await expect(page.getByText(`Year: ${movie.movie_release_year}`)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Description" })).toBeVisible();
});
