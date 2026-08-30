import { expect, test } from "@playwright/test";

test.describe("marketing landing", () => {
  test("shows hero and get-started at 375×812", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Custom orders, without the notebook pile" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Free during early access" })).toBeVisible();
  });

  test("lists live tools and a thumb-zone start bar on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Live in the app")).toBeVisible();
    await expect(page.getByText("Not built yet")).toBeVisible();
    await expect(page.getByText("In-store POS / till")).toBeVisible();
    await expect(page.locator(".mkt-table-wrap")).toHaveCount(0);
    await page.locator("#pricing").scrollIntoViewIfNeeded();
    await expect(page.locator(".mkt-sticky-cta.is-visible")).toBeVisible();
    await expect(
      page.locator(".mkt-sticky-cta").getByRole("link", { name: "Get started with Fashionista" }),
    ).toBeVisible();
  });

  test("opens the mobile drawer and closes it", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.getByRole("button", { name: "Close menu" }).first().click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("shows hero and get-started at 1280×720", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Custom orders, without the notebook pile" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Free during early access" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Features" }).first()).toBeVisible();
  });

  test("Get started goes to sign-in and does not show rupee plans", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Yearly" })).toHaveCount(0);
    await expect(page.getByText("₹")).toHaveCount(0);
    await page.getByRole("link", { name: "Get started with Fashionista" }).first().click();
    await expect(page).toHaveURL(/sign-in/);
  });

  test("keeps content visible with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "What you can do today" })).toBeVisible();
    await expect(page.getByText("I open a customer and see the stage")).toBeVisible();
    await expect(page.getByText(/Sample quotes for layout/)).toBeVisible();
  });

  test("secondary marketing routes return 200", async ({ page }) => {
    for (const path of ["/track", "/blog", "/privacy", "/terms"]) {
      const response = await page.goto(path);
      expect(response?.ok()).toBeTruthy();
    }
  });
});
