import type {
  AccessItem,
  FeatureCard,
  HeroContent,
  HowItWorksStep,
  MarketingSite,
  NavItem,
  SocialLink,
  Testimonial,
} from "@/lib/marketing/types";

export const site: MarketingSite = {
  brandName: "Fashionista",
  wordmarkLead: "Fashion",
  wordmarkAccent: "ista",
  tagline:
    "A phone-first studio for tailors and made-to-order designers: customers, measurements, orders, payments, and a feed of the work.",
  supportEmail: "support@fashionista.in",
  supportPhone: "+91 99941 64140",
  seoTitle: "Fashionista — Measurements, orders, and work for tailors",
  seoDescription:
    "Track measurements, custom orders, and payments. Share fittings with people you trust, and post finished work. Sign in with your phone.",
  pricingEyebrow: "Get started",
  pricingHeadline: "Free during early access",
  pricingSubtext: "No paid plans yet. Sign in with your phone and use the tools that are live.",
  pricingFootnote:
    "There is no trial clock and no checkout. When paid plans exist, this page will say so.",
  includedLead: "Live in the app",
  comingLaterLead: "Not built yet",
  featuresEyebrow: "Features",
  featuresHeadline: "What you can do today",
  featuresSubtext: "Built for made-to-order work, not a boutique till or stock room.",
  howEyebrow: "How it works",
  howHeadline: "From a new number to a finished piece",
  howSubtext: "Designer or customer — same sign-in, different home.",
  testimonialsEyebrow: "From the bench",
  testimonialsHeadline: "How the days are supposed to feel",
  testimonialsSubtext: "Short samples of the jobs Fashionista is built for.",
  testimonialsDisclaimer:
    "Sample quotes for layout — not independently verified customer reviews.",
};

export const navItems: NavItem[] = [
  { id: "features", label: "Features", href: "/#features", placement: "header" },
  { id: "solutions", label: "How it works", href: "/#how-it-works", placement: "header" },
  { id: "testimonials", label: "Stories", href: "/#testimonials", placement: "header" },
  { id: "pricing", label: "Get started", href: "/#pricing", placement: "header" },
  { id: "track", label: "Track your order", href: "/track", placement: "header" },
  { id: "blog", label: "Blog", href: "/blog", placement: "header" },
  { id: "ql-features", label: "Features", href: "/#features", placement: "footerQuick" },
  { id: "ql-pricing", label: "Get started", href: "/#pricing", placement: "footerQuick" },
  { id: "ql-testimonials", label: "Stories", href: "/#testimonials", placement: "footerQuick" },
  { id: "ql-about", label: "About Us", href: "/about", placement: "footerQuick" },
  { id: "ql-contact", label: "Contact", href: "/contact", placement: "footerQuick" },
  { id: "res-help", label: "Help Center", href: "/help", placement: "footerResources" },
  { id: "res-blog", label: "Blog", href: "/blog", placement: "footerResources" },
  { id: "res-contact", label: "Contact Us", href: "/contact", placement: "footerResources" },
];

export const hero: HeroContent = {
  eyebrow: "For tailors and made-to-order designers",
  headline: "Custom orders, without the notebook pile",
  subheading: site.seoDescription,
  primaryCta: { label: "Get started", href: "/sign-in" },
  secondaryCta: { label: "See how it works", href: "/#how-it-works" },
  trustItems: ["Sign in with your phone", "No credit card", "Works when the signal drops"],
};

export const features: FeatureCard[] = [
  {
    id: "measurements",
    icon: "Ruler",
    title: "Measurements",
    description: "Save sets in cm or inches, including your own fields, on the customer or on their account.",
  },
  {
    id: "orders",
    icon: "Package",
    title: "Orders",
    description: "Move a job from new order through fitting to delivered, one stage at a time.",
  },
  {
    id: "customers",
    icon: "Users",
    title: "Customers",
    description: "Name, phone, tags, and a call or WhatsApp link from the record. Import one contact when you need it.",
  },
  {
    id: "payments",
    icon: "Banknote",
    title: "Payments",
    description: "Record cash or mobile money. See what is left to collect and a simple profit figure on the order.",
  },
  {
    id: "sharing",
    icon: "Share2",
    title: "Measurement sharing",
    description: "Request a set only after both of you have Fashionista accounts and the customer agrees.",
  },
  {
    id: "social",
    icon: "Image",
    title: "Show the work",
    description: "Post finished pieces, follow other makers, and explore. Like, comment, and repost from the feed.",
  },
  {
    id: "reminders",
    icon: "Bell",
    title: "Reminders",
    description: "Due and overdue alerts in the inbox, with optional push on this device.",
  },
  {
    id: "offline",
    icon: "WifiOff",
    title: "Works offline",
    description: "Open recent work and queue a stage or payment update until you are back online.",
  },
];

export const howItWorks: HowItWorksStep[] = [
  {
    index: 1,
    title: "Sign in",
    description: "Enter your phone number, confirm the code, and pick designer or customer.",
  },
  {
    index: 2,
    title: "Add people",
    description: "Save a customer, or import the one contact you select. Contacts are not uploaded in bulk.",
  },
  {
    index: 3,
    title: "Run the order",
    description: "Attach measurements, tap through production stages, and record payments as they come in.",
  },
  {
    index: 4,
    title: "Show the work",
    description: "Post a photo when a piece is ready. Customers can follow you and share measurements when you ask.",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "radha",
    emoji: "😊",
    quote: "I open a customer and see the stage without digging through WhatsApp.",
    name: "Radha",
    business: "Tailoring",
    location: "Madurai",
  },
  {
    id: "kwame",
    emoji: "🪡",
    quote: "Fittings and what they still owe sit on the same screen.",
    name: "Kwame Mensah",
    business: "Atelier Menswear",
    location: "Accra",
  },
  {
    id: "ama",
    emoji: "✂️",
    quote: "I sent my measurements once. My tailor asked when they needed a new set.",
    name: "Ama Boateng",
    business: "Customer",
    location: "Kumasi",
  },
];

export const includedNow: AccessItem[] = [
  { id: "studio", label: "Studio glance (overdue orders and outstanding)" },
  { id: "customers", label: "Customers and contact import" },
  { id: "measurements", label: "Measurements and linked-account sharing" },
  { id: "orders", label: "Orders with seven production stages" },
  { id: "payments", label: "Payment history (cash and mobile money)" },
  { id: "reminders", label: "Due reminders and optional push" },
  { id: "social", label: "Feed, explore, follow, likes, and comments" },
  { id: "offline", label: "Offline viewing and queued updates" },
];

export const comingLater: AccessItem[] = [
  { id: "invoices", label: "Invoice PDFs and send-to-customer" },
  { id: "pos", label: "In-store POS / till" },
  { id: "inventory", label: "Fabric and supply inventory" },
  { id: "stock", label: "Boutique stock counts and low-stock alerts" },
  { id: "catalog", label: "Public product catalog" },
  { id: "payroll", label: "Payroll" },
  { id: "expenses", label: "Shop expense ledger" },
];

export const socialLinks: SocialLink[] = [
  { network: "instagram", href: null, label: "Instagram (profile coming soon)" },
  { network: "facebook", href: null, label: "Facebook (profile coming soon)" },
  { network: "whatsapp", href: null, label: "WhatsApp (profile coming soon)" },
];

/** Header nav items for the sticky marketing bar and drawer. */
export function headerNav(): NavItem[] {
  return navItems.filter((item) => item.placement === "header");
}

/** Footer column: in-page and about/contact shortcuts. */
export function footerQuickLinks(): NavItem[] {
  return navItems.filter((item) => item.placement === "footerQuick");
}

/** Footer column: help, blog, and contact. */
export function footerResourceLinks(): NavItem[] {
  return navItems.filter((item) => item.placement === "footerResources");
}
