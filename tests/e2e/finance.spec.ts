import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

test.describe("Finance", () => {
  test("opens from HUB and shows the month's income and spending", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Finance/ }).click();
    await expect(page).toHaveURL("/apps/finance");

    await expect(page.getByRole("heading", { level: 1, name: "Finance" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "December 2099" })).toBeVisible();
    await expect(page.getByText("$12,829.03")).toBeVisible();
    await expect(page.getByText("$22,095.70")).toBeVisible();
    await expect(page.getByText("Synced from Monarch")).toBeVisible();

    await expectAccessible(page);
  });

  test("leads back to HUB", async ({ page }) => {
    await page.goto("/apps/finance");
    await page.getByRole("link", { name: "HUB" }).click();
    await expect(page).toHaveURL("/");
  });
});
