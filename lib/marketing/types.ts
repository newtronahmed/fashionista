export type NavPlacement = "header" | "footerQuick" | "footerResources";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  placement: NavPlacement;
};

export type HeroCta = {
  label: string;
  href: string;
};

export type HeroContent = {
  eyebrow: string;
  headline: string;
  subheading: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  trustItems: readonly [string, string, string];
};

export type FeatureIconName =
  | "Ruler"
  | "Package"
  | "Receipt"
  | "CreditCard"
  | "Boxes"
  | "ShoppingBag"
  | "BarChart3"
  | "Image";

export type FeatureCard = {
  id: string;
  icon: FeatureIconName;
  title: string;
  description: string;
};

export type HowItWorksStep = {
  index: 1 | 2 | 3 | 4;
  title: string;
  description: string;
};

export type Testimonial = {
  id: string;
  emoji: string;
  quote: string;
  name: string;
  business: string;
  location: string;
};

export type PlanId = "basic-tailoring" | "basic-boutique" | "standard" | "pro";

export type Plan = {
  id: PlanId;
  name: string;
  monthlyInr: number;
  popular: boolean;
  ctaLabel: string;
  ctaHref: "/sign-in";
};

export type PlanCapability = {
  id: string;
  label: string;
  included: Record<PlanId, boolean>;
};

export type SocialNetwork = "instagram" | "facebook" | "whatsapp";

export type SocialLink = {
  network: SocialNetwork;
  /** Official URL, or null until a profile exists (do not use "#"). */
  href: string | null;
  label: string;
};

export type MarketingSite = {
  brandName: string;
  wordmarkLead: string;
  wordmarkAccent: string;
  tagline: string;
  testimonialsDisclaimer: string;
  supportEmail: string;
  supportPhone: string;
  seoTitle: string;
  seoDescription: string;
  pricingEyebrow: string;
  pricingHeadline: string;
  pricingSubtext: string;
  pricingFootnote: string;
  /** Phone-first comparison lead — used instead of the wide table. */
  comparePhoneLead: string;
  featuresEyebrow: string;
  featuresHeadline: string;
  featuresSubtext: string;
  howEyebrow: string;
  howHeadline: string;
  howSubtext: string;
  testimonialsEyebrow: string;
  testimonialsHeadline: string;
  testimonialsSubtext: string;
};
