import { expect, test } from "@playwright/test";

test.describe("marketing landing", () => {
  test("shows hero and pricing at 375×812", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Manage Your Tailoring & Boutique Business with Ease" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Simple, Transparent Pricing" })).toBeVisible();
  });

  test("uses a stacked comparison and a thumb-zone login bar on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Every plan includes")).toBeVisible();
    await expect(page.locator(".mkt-table-wrap")).toBeHidden();
    await page.locator("#pricing").scrollIntoViewIfNeeded();
    await expect(page.locator(".mkt-sticky-cta.is-visible")).toBeVisible();
    await expect(page.locator(".mkt-sticky-cta").getByRole("link", { name: "Log in to StitchDesk" })).toBeVisible();
  });

  test("opens the mobile drawer and closes it", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.getByRole("button", { name: "Close menu" }).first().click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("shows hero and pricing at 1280×720", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Manage Your Tailoring & Boutique Business with Ease" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Simple, Transparent Pricing" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Features" }).first()).toBeVisible();
  });

  test("toggles yearly price and Choose goes to sign-in", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await page.getByRole("button", { name: "Yearly" }).click();
    await expect(page.getByText("₹9,990").first()).toBeVisible();
    await page.getByRole("link", { name: "Choose" }).nth(2).click();
    await expect(page).toHaveURL(/sign-in/);
  });

  test("keeps content visible with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Everything You Need to Run Your Business" }),
    ).toBeVisible();
    await expect(page.getByText("The application is fantastic")).toBeVisible();
    await expect(page.getByText(/Sample quotes for layout/)).toBeVisible();
  });

  test("secondary marketing routes return 200", async ({ page }) => {
    for (const path of ["/track", "/blog", "/privacy", "/terms"]) {
      const response = await page.goto(path);
      expect(response?.ok()).toBeTruthy();
    }
  });
});
