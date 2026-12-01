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

    const portfolio = page.getByRole("region", { name: "Portfolio" });
    await expect(portfolio.getByText("Total")).toBeVisible();
    await expect(portfolio.getByText("$500,000")).toBeVisible();
    await expect(portfolio.getByRole("listitem")).toHaveCount(3);

    await expectAccessible(page);
  });

  test("switches apps from the header", async ({ page }) => {
    await page.goto("/apps/finance");
    const apps = page.getByRole("navigation", { name: "Apps" });
    await expect(apps.getByRole("link", { name: "Finance" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await apps.getByRole("link", { name: "House" }).click();
    await expect(page).toHaveURL("/apps/house");
    await expect(apps.getByRole("link", { name: "House" })).toHaveAttribute("aria-current", "page");

    await apps.getByRole("link", { name: "HUB" }).click();
    await expect(page).toHaveURL("/");
  });
});
