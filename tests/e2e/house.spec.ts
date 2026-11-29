import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

// Desktop and mobile share one saved plan and may run at the same time, so every test
// either leaves it alone or saves the same values.
test.describe("House", () => {
  test("opens from HUB with the goal and monthly amount", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /House/ }).click();
    await expect(page).toHaveURL("/apps/house");

    await expect(page.getByRole("heading", { level: 1, name: "House" })).toBeVisible();
    await expect(page.getByText(/^of \$200,000 · \d+%$/)).toBeVisible();
    await expect(page.getByLabel("Goal")).toHaveValue("200000");
    await expect(page.getByLabel("Added each month")).toHaveValue("10000");

    await expectAccessible(page);
  });

  test("saves the amount and keeps it after a reload", async ({ page }) => {
    await page.goto("/apps/house");
    await page.getByRole("textbox", { name: "Saved so far" }).fill("$10,000");
    await expect(page.getByRole("img", { name: /House 5% full/ })).toBeVisible();
    await expect(page.getByText(/you'll reach \$200,000 by/)).toBeVisible();
    await expect(page.getByText("1 year 7 months")).toBeVisible();

    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("status")).toHaveText("Saved");

    await page.reload();
    await expect(page.getByText("of $200,000 · 5%")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Saved so far" })).toHaveValue("10000");
  });

  test("refuses an amount that isn't a number", async ({ page }) => {
    await page.goto("/apps/house");
    await page.getByLabel("Added each month").fill("lots");
    await page.getByRole("button", { name: "Save" }).click();
    // Not getByRole("alert"): Next.js renders its own route announcer with that role.
    await expect(page.getByText("Enter an amount.")).toBeVisible();
  });
});
