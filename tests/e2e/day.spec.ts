import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

// Desktop and mobile share one schedule and may run at the same time, so the test that
// changes it runs in one project only.

test.describe("Day", () => {
  test("opens from the header", async ({ page }) => {
    await page.goto("/apps/house");
    await page.getByRole("navigation", { name: "Apps" }).getByRole("link", { name: "Day" }).click();
    await expect(page).toHaveURL("/apps/day");
    await expect(page.getByRole("heading", { level: 1, name: "Day" })).toBeVisible();
    await expectAccessible(page);
  });

  test("starts from a sample day, then adds, edits and deletes a block", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Changes shared data");

    await page.goto("/apps/day");
    const day = page.getByRole("list", { name: "Typical day" });

    // A fresh day offers a sample (global setup empties it).
    const sample = page.getByRole("button", { name: "Start with a sample day" });
    if (await sample.isVisible()) await sample.click();
    await expect(day.getByRole("button", { name: /^7:00 AM Wake up/ })).toBeVisible();
    // Exactly one block is on now, and it's shown on top.
    await expect(page.getByRole("region", { name: "Now" })).toBeVisible();
    await expectAccessible(page);

    await page.getByRole("button", { name: "Add a block" }).click();
    const added = page.getByRole("form", { name: "New block" });
    await added.getByLabel("Starts at").fill("06:15");
    await added.getByLabel("What").fill("Run");
    await added.getByRole("button", { name: "Add" }).click();
    await expect(day.getByRole("button", { name: /^6:15 AM Run/ })).toBeVisible();
    // Sorted in: the run comes first.
    await expect(day.getByRole("button").first()).toHaveAccessibleName(/^6:15 AM Run/);

    await day.getByRole("button", { name: /^6:15 AM Run/ }).click();
    const edited = page.getByRole("form", { name: "Edit Run" });
    await edited.getByLabel("What").fill("Morning run");
    await edited.getByRole("button", { name: "Save" }).click();
    await expect(day.getByRole("button", { name: /^6:15 AM Morning run/ })).toBeVisible();

    await page.reload();
    await day.getByRole("button", { name: /^6:15 AM Morning run/ }).click();
    await page
      .getByRole("form", { name: "Edit Morning run" })
      .getByRole("button", { name: "Delete" })
      .click();
    await expect(day.getByRole("button", { name: /Morning run/ })).toHaveCount(0);
  });
});
