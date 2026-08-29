import type {
  FeatureCard,
  HeroContent,
  HowItWorksStep,
  MarketingSite,
  NavItem,
  Plan,
  PlanCapability,
  SocialLink,
  Testimonial,
} from "@/lib/marketing/types";

export const site: MarketingSite = {
  brandName: "StitchDesk",
  wordmarkLead: "Stitch",
  wordmarkAccent: "Desk",
  tagline:
    "The complete business management solution for tailors and boutique owners. Simplify your operations and grow your business.",
  supportEmail: "support@stitchdesk.in",
  supportPhone: "+91 99941 64140",
  seoTitle: "StitchDesk — Tailoring & Boutique Business Software",
  seoDescription:
    "The all-in-one solution for tailors and boutique owners. From measurements to invoicing, manage your entire business from a single, beautiful dashboard.",
  pricingEyebrow: "Pricing",
  pricingHeadline: "Simple, Transparent Pricing",
  pricingSubtext: "Get started today, no credit card required",
  pricingFootnote: "All plans include full access to every feature during the 30-day trial.",
  comparePhoneLead: "Every plan includes",
  featuresEyebrow: "Features",
  featuresHeadline: "Everything You Need to Run Your Business",
  featuresSubtext: "Powerful tools designed specifically for tailors and boutique owners",
  howEyebrow: "How it Works",
  howHeadline: "Get Started in 4 Simple Steps",
  howSubtext: "From signup to success — we've streamlined every step of the process.",
  testimonialsEyebrow: "Testimonials",
  testimonialsHeadline: "Loved by Tailors & Boutique Owners",
  testimonialsSubtext: "See what our customers have to say about their experience",
  testimonialsDisclaimer:
    "Sample quotes for layout — not independently verified customer reviews.",
};

export const navItems: NavItem[] = [
  { id: "features", label: "Features", href: "/#features", placement: "header" },
  { id: "solutions", label: "Solutions", href: "/#how-it-works", placement: "header" },
  { id: "testimonials", label: "Testimonials", href: "/#testimonials", placement: "header" },
  { id: "pricing", label: "Pricing", href: "/#pricing", placement: "header" },
  { id: "track", label: "Track your order", href: "/track", placement: "header" },
  { id: "blog", label: "Blog", href: "/blog", placement: "header" },
  { id: "ql-features", label: "Features", href: "/#features", placement: "footerQuick" },
  { id: "ql-pricing", label: "Pricing", href: "/#pricing", placement: "footerQuick" },
  { id: "ql-testimonials", label: "Testimonials", href: "/#testimonials", placement: "footerQuick" },
  { id: "ql-about", label: "About Us", href: "/about", placement: "footerQuick" },
  { id: "ql-contact", label: "Contact", href: "/contact", placement: "footerQuick" },
  { id: "res-help", label: "Help Center", href: "/help", placement: "footerResources" },
  { id: "res-blog", label: "Blog", href: "/blog", placement: "footerResources" },
  { id: "res-contact", label: "Contact Us", href: "/contact", placement: "footerResources" },
];

export const hero: HeroContent = {
  eyebrow: "🧵 Built for Tailors & Boutiques",
  headline: "Manage Your Tailoring & Boutique Business with Ease",
  subheading: site.seoDescription,
  primaryCta: { label: "Log in", href: "/sign-in" },
  secondaryCta: { label: "See how it works", href: "/#how-it-works" },
  trustItems: ["30-day free trial", "No credit card required", "Cancel anytime"],
};

export const features: FeatureCard[] = [
  {
    id: "measurements",
    icon: "Ruler",
    title: "Measurements",
    description: "Store customer measurements digitally with precision and easy access anytime.",
  },
  {
    id: "orders",
    icon: "Package",
    title: "Order Management",
    description: "Track orders seamlessly from creation to delivery with real-time updates.",
  },
  {
    id: "invoicing",
    icon: "Receipt",
    title: "Invoicing",
    description: "Generate professional invoices instantly and get paid faster.",
  },
  {
    id: "pos",
    icon: "CreditCard",
    title: "POS System",
    description: "In-store sales made simple with our intuitive point of sale system.",
  },
  {
    id: "tailoring-inventory",
    icon: "Boxes",
    title: "Tailoring Inventory",
    description: "Track materials and supplies with automated low-stock alerts.",
  },
  {
    id: "products",
    icon: "ShoppingBag",
    title: "Product Management",
    description: "Manage your boutique catalog with beautiful product displays.",
  },
  {
    id: "stock",
    icon: "BarChart3",
    title: "Stock Management",
    description: "Real-time stock monitoring with detailed analytics and reports.",
  },
  {
    id: "gallery",
    icon: "Image",
    title: "Gallery",
    description: "Showcase your beautiful work and attract new customers.",
  },
];

export const howItWorks: HowItWorksStep[] = [
  {
    index: 1,
    title: "Sign Up",
    description: "Create your account in minutes. No credit card required to get started.",
  },
  {
    index: 2,
    title: "Set Up Shop",
    description: "Add your products, set your pricing, and personalize your boutique profile.",
  },
  {
    index: 3,
    title: "Take Orders",
    description: "Capture measurements and manage every customer request effortlessly.",
  },
  {
    index: 4,
    title: "Grow Business",
    description: "Track revenue, view analytics, and scale your tailoring business.",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "radha",
    emoji: "😊",
    quote: "The application is fantastic",
    name: "Radha",
    business: "Tailoring & Boutique",
    location: "Madurai",
  },
  {
    id: "kwame",
    emoji: "🪡",
    quote: "Orders, fittings, and invoices finally live in one calm place.",
    name: "Kwame Mensah",
    business: "Atelier Menswear",
    location: "Accra",
  },
  {
    id: "priya",
    emoji: "✂️",
    quote: "Stock alerts keep my boutique shelves honest — no more surprise shortages.",
    name: "Priya Nair",
    business: "Silk & Thread",
    location: "Coimbatore",
  },
];

export const plans: Plan[] = [
  {
    id: "basic-tailoring",
    name: "Basic Tailoring",
    monthlyInr: 499,
    popular: false,
    ctaLabel: "Choose",
    ctaHref: "/sign-in",
  },
  {
    id: "basic-boutique",
    name: "Basic Boutique",
    monthlyInr: 699,
    popular: false,
    ctaLabel: "Choose",
    ctaHref: "/sign-in",
  },
  {
    id: "standard",
    name: "Standard",
    monthlyInr: 999,
    popular: true,
    ctaLabel: "Choose",
    ctaHref: "/sign-in",
  },
  {
    id: "pro",
    name: "Pro",
    monthlyInr: 1499,
    popular: false,
    ctaLabel: "Choose",
    ctaHref: "/sign-in",
  },
];

const allIncluded = {
  "basic-tailoring": true,
  "basic-boutique": true,
  standard: true,
  pro: true,
} as const;

export const capabilities: PlanCapability[] = [
  { id: "dashboard", label: "Dashboard", included: allIncluded },
  { id: "measurements", label: "Measurements", included: allIncluded },
  { id: "customers", label: "Customers", included: allIncluded },
  { id: "orders", label: "Orders", included: allIncluded },
  { id: "invoice", label: "Invoice", included: allIncluded },
  { id: "pos", label: "POS", included: allIncluded },
  { id: "tailoring-inventory", label: "Tailoring Inventory", included: allIncluded },
  { id: "boutique", label: "Boutique (Products)", included: allIncluded },
  { id: "reminders", label: "Reminders", included: allIncluded },
  { id: "payroll", label: "Payroll", included: allIncluded },
  { id: "expense", label: "Expense Tracker", included: allIncluded },
  { id: "gallery", label: "Gallery", included: allIncluded },
];

export const socialLinks: SocialLink[] = [
  { network: "instagram", href: null, label: "Instagram (profile coming soon)" },
  { network: "facebook", href: null, label: "Facebook (profile coming soon)" },
  { network: "whatsapp", href: null, label: "WhatsApp (profile coming soon)" },
];

/**
 * Yearly display amount: ten months of the monthly price (two months free).
 */
export function yearlyInr(monthlyInr: number): number {
  return monthlyInr * 10;
}

/**
 * Formats a rupee amount with Indian digit grouping.
 */
export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function headerNav(): NavItem[] {
  return navItems.filter((item) => item.placement === "header");
}

export function footerQuickLinks(): NavItem[] {
  return navItems.filter((item) => item.placement === "footerQuick");
}

export function footerResourceLinks(): NavItem[] {
  return navItems.filter((item) => item.placement === "footerResources");
}
