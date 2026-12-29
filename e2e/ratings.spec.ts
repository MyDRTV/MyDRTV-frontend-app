import { expect, test } from "./fixtures/test";
import { login } from "./helpers/auth";

test("user can create, update, and remove a seeded movie rating", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();
  const movie = (await database.getMovies(account))[0];
  await login(page, account);

  const myRatingResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().endsWith(
        `/api/mydrtv/ratings/${movie.movie_pk}/my-rating`,
      ),
  );
  await page.getByLabel(movie.movie_title).click();
  expect((await myRatingResponse).status()).toBe(200);

  const createResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith(
        `/api/mydrtv/ratings/${movie.movie_pk}/ratings`,
      ),
  );
  await page.getByRole("button", { name: "Rate 4 stars" }).click();
  expect((await createResponse).status()).toBe(201);

  const updateResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      /\/api\/mydrtv\/ratings\/[a-f0-9]{32}$/.test(
        new URL(response.url()).pathname,
      ),
  );
  await page.getByRole("button", { name: "Rate 2 stars" }).click();
  expect((await updateResponse).status()).toBe(200);

  const decrementResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      /\/api\/mydrtv\/ratings\/[a-f0-9]{32}$/.test(
        new URL(response.url()).pathname,
      ),
  );
  await page.getByRole("button", { name: "Rate 1 star" }).click();
  expect((await decrementResponse).status()).toBe(200);

  const deleteResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "DELETE" &&
      /\/api\/mydrtv\/ratings\/[a-f0-9]{32}$/.test(
        new URL(response.url()).pathname,
      ),
  );
  await page.getByRole("button", { name: "Rate 1 star" }).click();
  expect((await deleteResponse).status()).toBe(204);
});
