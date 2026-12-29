import { expect, test } from "./fixtures/test";
import { login } from "./helpers/auth";

test("user can update profile fields and log out", async ({
  page,
  database,
}) => {
  const account = await database.createAccount();
  if (!account.userPk) throw new Error("Created test account has no user ID");
  await login(page, account);
  await page.getByRole("button", { name: "My profile" }).click();

  await expect(page.getByText(new RegExp(`Name: ${account.username}`))).toBeVisible();

  const updatedName = `${account.username}_updated`;
  const nameResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith(`/api/mydrtv/users/${account.userPk}`),
  );
  await page.getByLabel("Edit Name").click();
  await page.getByLabel("Name").fill(updatedName);
  await page.getByRole("button", { name: "Save" }).click();
  expect((await nameResponse).status()).toBe(200);
  await expect(page.getByText(new RegExp(`Name: ${updatedName}`))).toBeVisible();

  const updatedEmail = account.email.replace(/^e2e-/, "updated-");
  const emailResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith(`/api/mydrtv/users/${account.userPk}`),
  );
  await page.getByLabel("Edit Email").click();
  await page.getByLabel("Email").fill(updatedEmail);
  await page.getByRole("button", { name: "Save" }).click();
  expect((await emailResponse).status()).toBe(200);
  await expect(page.getByText(`Email: ${updatedEmail}`)).toBeVisible();

  const passwordResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith(`/api/mydrtv/users/${account.userPk}/password`),
  );
  await page.getByLabel("Edit Password").click();
  await page.getByLabel("Password").fill("Updated-E2E-Password-456!");
  await page.getByRole("button", { name: "Save" }).click();
  expect((await passwordResponse).status()).toBe(200);

  const logoutResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().endsWith("/api/mydrtv/auth/logout"),
  );
  await page.getByRole("button", { name: "Log out" }).click();
  expect((await logoutResponse).status()).toBe(204);
  await expect(page).toHaveURL(/\/login$/);
});

test("user can delete their own account", async ({ page, database }) => {
  const account = await database.createAccount();
  if (!account.userPk) throw new Error("Created test account has no user ID");
  await login(page, account);
  await page.getByRole("button", { name: "My profile" }).click();
  await expect(
    page.getByRole("button", { name: "Delete account" }),
  ).toBeVisible();

  const deleteResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "DELETE" &&
      response.url().endsWith(`/api/mydrtv/users/${account.userPk}`),
  );
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Delete account" }).click();

  expect((await deleteResponse).status()).toBe(204);
  await expect(page).toHaveURL(/\/login$/);
});
