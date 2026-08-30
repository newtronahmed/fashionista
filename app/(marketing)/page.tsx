import type { Metadata } from "next";
import { Features } from "@/components/marketing/features";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Pricing } from "@/components/marketing/pricing";
import { Testimonials } from "@/components/marketing/testimonials";
import { site } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: { absolute: site.seoTitle },
  description: site.seoDescription,
};

/** Public conversion landing for tailors and made-to-order designers. */
export default function MarketingLandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Pricing />
    </>
  );
}
