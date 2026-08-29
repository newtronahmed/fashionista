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

  test("shows hero and pricing at 1280×720", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Manage Your Tailoring & Boutique Business with Ease" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Simple, Transparent Pricing" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Features" }).first()).toBeVisible();
  });

  test("keeps content visible with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Everything You Need to Run Your Business" }),
    ).toBeVisible();
    await expect(page.getByText("The application is fantastic")).toBeVisible();
  });

  test("secondary marketing routes return 200", async ({ page }) => {
    for (const path of ["/track", "/blog", "/privacy", "/terms"]) {
      const response = await page.goto(path);
      expect(response?.ok()).toBeTruthy();
    }
  });
});
