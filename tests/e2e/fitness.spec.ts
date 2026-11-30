import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

test.describe("Fitness", () => {
  test("opens from HUB and lists the morning workout", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("link", { name: /Fitness/ })
      .first()
      .click();
    await expect(page).toHaveURL("/apps/fitness");

    await expect(page.getByRole("heading", { level: 1, name: "Fitness" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Утренняя тренировка" })).toBeVisible();
    const exercises = page.getByRole("list", { name: "Упражнения" }).getByRole("listitem");
    await expect(exercises.first()).toContainText("Приседания");
    await expectAccessible(page);
  });
});
