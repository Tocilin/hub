import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

test.describe("Day", () => {
  test("opens from the header and shows the routine", async ({ page }) => {
    await page.goto("/apps/house");
    await page.getByRole("navigation", { name: "Apps" }).getByRole("link", { name: "Day" }).click();
    await expect(page).toHaveURL("/apps/day");

    await expect(page.getByRole("heading", { level: 1, name: "Day" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Понедельник — пятница" })).toBeVisible();
    for (const section of ["Утро", "Рабочий день", "Вечер", "Подготовка ко сну"]) {
      await expect(page.getByRole("region", { name: section })).toBeVisible();
    }
    // One item is marked as on now, whatever the time.
    await expect(page.locator('[aria-current="time"]')).toHaveCount(1);
    await expectAccessible(page);
  });
});
