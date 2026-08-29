import { describe, expect, it } from "vitest";
import {
  features,
  formatInr,
  hero,
  howItWorks,
  plans,
  site,
  testimonials,
  yearlyInr,
} from "@/lib/marketing/content";

describe("yearlyInr", () => {
  it("returns ten times the monthly price", () => {
    expect(yearlyInr(499)).toBe(4990);
    expect(yearlyInr(1499)).toBe(14990);
  });
});

describe("marketing copy", () => {
  it("keeps the required hero strings", () => {
    expect(hero.eyebrow).toBe("🧵 Built for Tailors & Boutiques");
    expect(hero.headline).toBe("Manage Your Tailoring & Boutique Business with Ease");
    expect(hero.subheading).toBe(site.seoDescription);
    expect(hero.trustItems).toEqual([
      "30-day free trial",
      "No credit card required",
      "Cancel anytime",
    ]);
  });

  it("keeps plan names, monthly amounts, and the trial footnote", () => {
    expect(plans.map((plan) => [plan.name, plan.monthlyInr])).toEqual([
      ["Basic Tailoring", 499],
      ["Basic Boutique", 699],
      ["Standard", 999],
      ["Pro", 1499],
    ]);
    expect(plans.find((plan) => plan.popular)?.id).toBe("standard");
    expect(site.pricingFootnote).toBe(
      "All plans include full access to every feature during the 30-day trial.",
    );
    expect(formatInr(1499)).toBe("₹1,499");
  });

  it("ships eight features, four steps, and the Radha testimonial", () => {
    expect(features).toHaveLength(8);
    expect(howItWorks).toHaveLength(4);
    expect(testimonials.some((item) => item.name === "Radha" && item.location === "Madurai")).toBe(
      true,
    );
    expect(site.testimonialsDisclaimer).toMatch(/not independently verified/i);
    expect(site.wordmarkLead + site.wordmarkAccent).toBe(site.brandName);
    expect(site.comparePhoneLead).toBe("Every plan includes");
  });
});
