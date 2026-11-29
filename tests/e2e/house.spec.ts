import { expect, test } from "@playwright/test";

import { expectAccessible } from "./support/fixtures";

// Desktop and mobile share one saved amount and may run at the same time, so tests
// either leave it alone or save the same value.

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

  test("saves the amount set on the house and keeps it after a reload", async ({ page }) => {
    await page.goto("/apps/house");
    const slider = page.getByRole("slider", { name: "Saved for the house" });
    await slider.focus();
    // Home is $0; Page Up adds ten $500 steps.
    await page.keyboard.press("Home");
    await page.keyboard.press("PageUp");
    await page.keyboard.press("PageUp");
    await expect(slider).toHaveAttribute("aria-valuetext", "$10,000");

    await page.getByRole("button", { name: "Save $10,000" }).click();
    await expect(page.getByRole("status")).toHaveText("Saved");

    await page.reload();
    await expect(page.getByText("of $200,000 · 5%")).toBeVisible();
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
