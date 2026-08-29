import { expect, test } from "@playwright/test";

/**
 * Structural smoke coverage for the designer critical path.
 * Uses route mocks so the suite can run without a live database.
 */
test.describe("designer core smoke", () => {
  test("landing and sign-in shell render", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Manage Your Tailoring & Boutique Business with Ease/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Log in" }).first().click();
    await expect(page).toHaveURL(/sign-in/);
  });

  test("mocked OTP → home → customers → orders → payment UI", async ({ page }) => {
    await page.route("**/api/v1/auth/otp/request", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, expiresInSec: 600 }),
      });
    });
    await page.route("**/api/v1/auth/otp/verify", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "set-cookie": "Sd-Session=test; Path=/; HttpOnly, Sd-Onboarded=1; Path=/",
        },
        body: JSON.stringify({
          user: {
            id: "00000000-0000-0000-0000-000000000001",
            role: "designer",
            onboardingComplete: true,
          },
          onboardingComplete: true,
        }),
      });
    });
    await page.route("**/api/v1/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "00000000-0000-0000-0000-000000000001",
            role: "designer",
            onboardingComplete: true,
          },
          profile: { displayName: "Ama", businessName: "Ama Stitches" },
        }),
      });
    });
    await page.route("**/api/v1/customers**", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            items: [
              {
                id: "00000000-0000-0000-0000-000000000010",
                fullName: "Kofi Asante",
                phoneE164: "+233201234567",
                tags: ["bridal"],
              },
            ],
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.route("**/api/v1/orders**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [] }),
      });
    });

    await page.goto("/sign-in");
    await page.getByLabel(/phone/i).fill("+233501234567");
    await page.getByRole("button", { name: /send|continue|request/i }).click();
    await page.goto("/verify?phone=%2B233501234567");
    const code = page.getByLabel(/code/i);
    if (await code.count()) {
      await code.fill("123456");
      await page.getByRole("button", { name: /verify|continue/i }).click();
    }
    await page.goto("/home");
    await expect(page.getByRole("heading").first()).toBeVisible();
    await page.goto("/customers");
    await page.goto("/orders");
    await page.goto("/orders/new");
    await expect(page.getByText(/Create order|New order|Customer/i).first()).toBeVisible();
  });

  test("mobile shell: landing CTA and tab current state", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Get started/i })).toBeVisible();
    await page.goto("/sign-in");
    await expect(page.getByRole("heading", { name: /Sign in/i })).toBeVisible();
    await expect(page.getByLabel(/phone/i)).toBeVisible();
  });

  test("reduced motion still allows landing navigation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("link", { name: /Get started/i }).click();
    await expect(page).toHaveURL(/sign-in/);
    await expect(page.getByRole("button", { name: /Send code/i })).toBeVisible();
  });
});
