import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

// Desktop and mobile share one saved amount and may run at the same time, so only one
// test saves, in one project; the others don't depend on the stored value.

test.describe("House", () => {
  test("opens from HUB and shows the house", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /House/ }).click();
    await expect(page).toHaveURL("/apps/house");

    await expect(page.getByRole("heading", { level: 1, name: "House" })).toBeVisible();
    await expect(page.getByText(/^of \$200,000 · \d+%$/)).toBeVisible();
    await expect(page.getByRole("img", { name: /^House \d+% full/ })).toBeVisible();

    await expectAccessible(page);
  });

  test("saves the amount set on the house and keeps it after a reload", async ({
    page,
  }, testInfo) => {
    // Saving changes the one shared amount; run it in one project only.
    test.skip(testInfo.project.name !== "desktop", "Saves shared data");

    await page.goto("/apps/house");
    const slider = page.getByRole("slider", { name: "Saved for the house" });
    // Pick an amount different from what's stored, so there's always something to save.
    const stored = Number(await slider.getAttribute("aria-valuenow"));
    const [target, label, percent] =
      stored === 10_000 ? [15_000, "$15,000", "8%"] : [10_000, "$10,000", "5%"];

    await slider.focus();
    // Home is $0; Page Up adds ten $500 steps.
    await page.keyboard.press("Home");
    for (let amount = 0; amount < target; amount += 5_000) await page.keyboard.press("PageUp");
    await expect(slider).toHaveAttribute("aria-valuetext", label);

    await page.getByRole("button", { name: `Save ${label}` }).click();
    await expect(page.getByRole("status")).toHaveText("Saved");
    // The level stays where it was saved (it once reset to the first value after saving).
    await expect(slider).toHaveAttribute("aria-valuetext", label);
    await expect(page.getByRole("button", { name: /Save/ })).toHaveCount(0);

    await page.reload();
    await expect(page.getByText(`of $200,000 · ${percent}`)).toBeVisible();
    await expect(page.getByRole("button", { name: /Save/ })).toHaveCount(0);
  });

  test("snaps back when a change isn't saved", async ({ page }) => {
    await page.goto("/apps/house");
    const slider = page.getByRole("slider", { name: "Saved for the house" });
    const before = await slider.getAttribute("aria-valuetext");

    await slider.focus();
    await page.keyboard.press("End");
    await expect(page.getByRole("button", { name: "Save $200,000" })).toBeVisible();

    await expect(slider).toHaveAttribute("aria-valuetext", before!, { timeout: 6_000 });
    await expect(page.getByRole("button", { name: /Save/ })).toHaveCount(0);
  });

  test("follows a drag up the house", async ({ page }) => {
    await page.goto("/apps/house");
    const house = page.getByRole("img", { name: /^House \d+% full/ });
    // Wait until the house has been sized to the screen, so the drag hits it.
    await expect(house.locator("..")).toHaveAttribute("style", /width:\s*\d+px/);
    const box = (await house.boundingBox())!;
    const x = box.x + box.width / 2;

    // From the floor to about halfway up.
    await page.mouse.move(x, box.y + box.height * 0.93);
    await page.mouse.down();
    await page.mouse.move(x, box.y + box.height * 0.5, { steps: 10 });
    await page.mouse.up();

    const slider = page.getByRole("slider", { name: "Saved for the house" });
    const amount = Number((await slider.getAttribute("aria-valuenow"))!);
    expect(amount).toBeGreaterThan(80_000);
    expect(amount).toBeLessThan(120_000);
    await expect(page.getByRole("button", { name: /^Save \$/ })).toBeVisible();
  });
});
