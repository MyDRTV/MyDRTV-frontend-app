import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures/test";
import type { TestAccount } from "./fixtures/database";

function loginResponse(page: Page) {
  return page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith("/api/mydrtv/auth/login"),
  );
}

function signupResponse(page: Page) {
  return page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith("/api/mydrtv/auth/signup"),
  );
}

async function fillSignup(
  page: Page,
  account: Pick<TestAccount, "username" | "email" | "password">,
) {
  await page.getByLabel("Username").fill(account.username);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
}

test("login shows an error when credentials are rejected", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill("wrong-password");
  const response = loginResponse(page);
  await page.getByRole("button", { name: "Log in" }).click();

  expect((await response).status()).toBe(401);
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
});

test("login trims the email and navigates home after success", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(`  ${account.email}  `);
  await page.getByLabel("Password").fill(account.password);
  const response = loginResponse(page);
  await page.getByRole("button", { name: "Log in" }).click();

  expect((await response).status()).toBe(204);
  await expect(page).toHaveURL(/\/$/);
});

test("signup creates an account, logs in, and opens the movie screen", async ({
  page,
  database,
}) => {
  const account = database.newAccount();
  database.track(account);

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Sign up" }).click();
  await fillSignup(page, account);

  const createAccount = signupResponse(page);
  const login = loginResponse(page);
  await page.getByRole("button", { name: "Create account" }).click();

  expect((await createAccount).status()).toBe(201);
  expect((await login).status()).toBe(204);
  await expect(page).toHaveURL(/\/$/);
});

test("signup shows the backend validation message for an existing email", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Sign up" }).click();
  await fillSignup(page, {
    ...account,
    username: `${account.username}_duplicate`,
  });
  const response = signupResponse(page);
  await page.getByRole("button", { name: "Create account" }).click();

  const signup = await response;
  expect(signup.status()).toBe(409);

  const body: { message?: string | string[] } = await signup.json();
  const message = Array.isArray(body.message) ? body.message[0] : body.message;
  if (!message) throw new Error("Signup conflict response did not include a message");
  await expect(page.getByText(message)).toBeVisible();
});
