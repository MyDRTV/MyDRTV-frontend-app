import { expect, test } from "./fixtures/test";
import { login } from "./helpers/auth";

test("user can add a seeded movie to the watchlist and remove it again", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();
  const movie = (await database.getMovies(account))[0];
  await login(page, account);

  const addResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith("/api/mydrtv/watchlist"),
  );
  await page.getByLabel("Save movie").first().click();
  expect((await addResponse).status()).toBe(201);

  const listResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().endsWith("/api/mydrtv/watchlist"),
  );
  await page.getByRole("button", { name: "My watchlist" }).click();
  await expect(page).toHaveURL(/\/watchlist$/);
  expect((await listResponse).status()).toBe(200);
  await expect(page.getByLabel(movie.movie_title).last()).toBeVisible();

  const removeResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "DELETE" &&
      response.url().endsWith(`/api/mydrtv/watchlist/${movie.movie_pk}`),
  );
  await page.getByLabel("Remove from watchlist").last().click();
  expect((await removeResponse).status()).toBe(204);
  await expect(page.getByText("No movies yet.")).toBeVisible();
});
