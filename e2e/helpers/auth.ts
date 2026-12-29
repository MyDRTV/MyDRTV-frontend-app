import type { Page } from "@playwright/test";

import { expect } from "../fixtures/test";
import type { TestAccount } from "../fixtures/database";

export async function login(page: Page, account: TestAccount) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);

  const loginResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith("/api/mydrtv/auth/login"),
  );
  await page.getByRole("button", { name: "Log in" }).click();
  expect((await loginResponse).status()).toBe(204);
  await expect(page).toHaveURL(/\/$/);
}
