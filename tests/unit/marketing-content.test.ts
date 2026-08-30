import { describe, expect, it } from "vitest";
import {
  comingLater,
  features,
  hero,
  howItWorks,
  includedNow,
  site,
  testimonials,
} from "@/lib/marketing/content";

describe("marketing copy", () => {
  it("describes the shipped atelier product, not a boutique ERP", () => {
    expect(hero.eyebrow).toBe("For tailors and made-to-order designers");
    expect(hero.headline).toBe("Custom orders, without the notebook pile");
    expect(hero.subheading).toBe(site.seoDescription);
    expect(hero.trustItems).toEqual([
      "Sign in with your phone",
      "No credit card",
      "Works when the signal drops",
    ]);
    expect(site.seoDescription.toLowerCase()).not.toMatch(/\binvoice|\bpos\b|payroll|inventory/);
  });

  it("does not advertise paid plans or a trial", () => {
    expect(site.pricingHeadline).toBe("Free during early access");
    expect(site.pricingFootnote).toMatch(/no checkout/i);
    expect(site.includedLead).toBe("Live in the app");
    expect(site.comingLaterLead).toBe("Not built yet");
    expect(includedNow.some((item) => item.id === "orders")).toBe(true);
    expect(comingLater.map((item) => item.id)).toEqual(
      expect.arrayContaining(["pos", "inventory", "payroll"]),
    );
  });

  it("ships eight live features, four steps, and the Radha sample", () => {
    expect(features).toHaveLength(8);
    expect(features.map((item) => item.id)).not.toContain("pos");
    expect(howItWorks).toHaveLength(4);
    expect(howItWorks[1]?.title).toBe("Add people");
    expect(testimonials.some((item) => item.name === "Radha" && item.location === "Madurai")).toBe(
      true,
    );
    expect(testimonials.some((item) => /stock alert/i.test(item.quote))).toBe(false);
    expect(site.testimonialsDisclaimer).toMatch(/not independently verified/i);
    expect(site.wordmarkLead + site.wordmarkAccent).toBe(site.brandName);
  });
});
