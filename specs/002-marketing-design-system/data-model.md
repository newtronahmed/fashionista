# Data Model: Marketing Content (Static)

**Feature**: `002-marketing-design-system`  
**Date**: 2026-08-29  
**Storage**: Typed TypeScript modules (or JSON imported by the app). **No new database tables.**

This is a **content model** for the public site. It is not the CRM/order domain in `001-fashionista-mvp`.

## MarketingSite

| Field | Type | Rules |
|-------|------|--------|
| brandName | string | Exactly `Fashionista` |
| tagline | string | Footer description (exact brief copy) |
| supportEmail | string | `support@fashionista.in` |
| supportPhone | string | `+91 99941 64140` |
| seoTitle | string | Distinct from app default; see research §8 |
| seoDescription | string | Derived from hero subheading; ≤ ~155 chars |

## NavItem

| Field | Type | Rules |
|-------|------|--------|
| id | string | Stable key |
| label | string | Exact UI label |
| href | string | `#section-id` or pathname |
| placement | `header` \| `footerQuick` \| `footerResources` | |

**Header items**: Features `#features`, Solutions `#how-it-works`, Testimonials `#testimonials`, Pricing `#pricing`, Track your order `/track`, Blog `/blog`.

**Footer Quick Links**: Features, Pricing, Testimonials, About Us `/about`, Contact `/contact`.

**Footer Resources**: Help Center `/help`, Blog `/blog`, Contact Us `/contact`.

## HeroContent

| Field | Rules |
|-------|--------|
| eyebrow | `🧵 Built for Tailors & Boutiques` |
| headline | Exact H1 from spec |
| subheading | Exact subheading from spec |
| primaryCta | `{ label: "Log in", href: "/sign-in" }` |
| secondaryCta | `{ label: "See how it works", href: "#how-it-works" }` |
| trustItems | Three strings: 30-day free trial; No credit card required; Cancel anytime |

## FeatureCard

| Field | Type | Rules |
|-------|------|--------|
| id | string | slug |
| icon | Lucide name | See mapping below |
| title | string | Exact |
| description | string | Exact one sentence |

| Title | Icon |
|-------|------|
| Measurements | `Ruler` |
| Order Management | `Package` |
| Invoicing | `Receipt` |
| POS System | `CreditCard` |
| Tailoring Inventory | `Boxes` |
| Product Management | `ShoppingBag` |
| Stock Management | `BarChart3` |
| Gallery | `Image` |

Count MUST be 8. No extra marketing features in this increment.

## HowItWorksStep

| Field | Type | Rules |
|-------|------|--------|
| index | 1–4 | Displayed in a numbered circle |
| title | string | Sign Up; Set Up Shop; Take Orders; Grow Business |
| description | string | Exact brief copy |

## Testimonial

| Field | Type | Rules |
|-------|------|--------|
| id | string | |
| emoji | string | Single emoji avatar (or accessible img alt) |
| quote | string | No Lorem Ipsum |
| name | string | |
| business | string | |
| location | string | |

**Minimum three records.** Required sample:

- emoji `😊`, quote `The application is fantastic`, name `Radha`, business `Tailoring & Boutique`, location `Madurai`

Two additional samples MUST vary quote/name/city but stay in the tailoring/boutique niche (illustrative, not claimed as verified reviews).

## Plan

| Field | Type | Rules |
|-------|------|--------|
| id | `basic-tailoring` \| `basic-boutique` \| `standard` \| `pro` | |
| name | string | Exact: Basic Tailoring, Basic Boutique, Standard, Pro |
| monthlyInr | number | 499, 699, 999, 1499 |
| popular | boolean | `true` only for Standard |
| ctaLabel | string | `Choose` |
| ctaHref | string | `/sign-in` |

**Derived**: `yearlyInr = monthlyInr * 10` (research §4).

## PlanCapability

| Field | Type | Rules |
|-------|------|--------|
| id | string | |
| label | string | Exact row labels from spec |
| included | Record<Plan.id, boolean> | All `true` in this increment |

**Rows (order)**: Dashboard, Measurements, Customers, Orders, Invoice, POS, Tailoring Inventory, Boutique (Products), Reminders, Payroll, Expense Tracker, Gallery.

## SocialLink

| Field | Type | Rules |
|-------|------|--------|
| network | `instagram` \| `facebook` \| `whatsapp` | |
| href | string | Placeholder (`#`) until official URLs exist |
| label | string | Accessible name |

## State transitions

None. Content is static. UI-only states:

- Navbar: `scrolled` | `menuOpen`
- Pricing: `billingPeriod` = `monthly` | `yearly`
- Testimonials: `activeIndex` (carousel)
- Reveal: `pending` | `visible` (per section/card; skipped if reduced motion)

## Validation

- Copy fields MUST match `spec.md` FR-002 (audit in quickstart).
- `monthlyInr` MUST be positive integers; display with Indian grouping (`₹499`, `₹1,499`).
- Testimonials MUST include attribution (name + business + location).
- Nav `href` values MUST resolve to an in-page id or a shipped route.
