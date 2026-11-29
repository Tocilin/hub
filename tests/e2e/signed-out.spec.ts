import { expect, test } from "@playwright/test";

import { E2E_EMAIL, E2E_PASSWORD, E2E_UNAPPROVED_EMAIL } from "./support/constants";
import { expectAccessible } from "./support/fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("signed out", () => {
  for (const path of ["/", "/settings", "/apps/finance"]) {
    test(`${path} redirects to login`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL("/login");
      await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    });
  }

  test("login page is accessible and sends security headers", async ({ page }) => {
    const response = await page.goto("/login");
    const headers = response!.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["x-powered-by"]).toBeUndefined();
    await expectAccessible(page);
  });

  const invalid = "Incorrect email or password.";

  test("a wrong password is refused", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(E2E_EMAIL);
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: invalid })).toBeVisible();
    await expect(page).toHaveURL("/login");
    await expect(page.getByLabel("Email")).toHaveValue(E2E_EMAIL);
    await expectAccessible(page);
  });

  test("an unapproved account is refused even with its correct password", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(E2E_UNAPPROVED_EMAIL);
    await page.getByLabel("Password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    // Same message as a wrong password, so the form never reveals which email is allowed.
    await expect(page.getByRole("alert").filter({ hasText: invalid })).toBeVisible();
    await page.goto("/settings");
    await expect(page).toHaveURL("/login");
  });

  test("asks for both fields", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Enter your email and password." }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("not-an-email");
  });
});
