# Marketing UI Contract

**Feature**: `002-marketing-design-system`  
**Date**: 2026-08-29  
**Kind**: Presentation + static public routes (no new HTTP API)  
**Related**: [data-model.md](../data-model.md), [spec.md](../spec.md)

Authenticated APIs in `specs/001-fashionista-mvp/contracts/http-api.md` are **unchanged**.

---

## 1. Route map

| Path | Purpose |
|------|---------|
| `/` | Full marketing landing |
| `/track` | Explain that order tracking requires sign-in; CTA to `/sign-in` |
| `/blog` | Empty or placeholder post list |
| `/about` | Short About Us using footer brand description |
| `/contact` | Contact email + phone |
| `/help` | Help Center placeholder + contact |
| `/privacy` | Privacy Policy stub (not Lorem; real short policy outline) |
| `/terms` | Terms stub |

All of the above MUST render marketing nav + footer. They MUST NOT render the authenticated tab bar.

---

## 2. Landing composition

```text
MarketingNavbar (sticky)
main
  Hero              #hero
  Features          #features
  HowItWorks        #how-it-works   ← also “Solutions”
  Testimonials      #testimonials
  Pricing           #pricing
MarketingFooter
```

Section `id`s MUST match hash links. Skip-to-content link SHOULD target `#main` or `#hero`.

---

## 3. Component APIs

### MarketingNavbar

```ts
type MarketingNavbarProps = {
  brand: string; // "Fashionista"
  items: { label: string; href: string }[];
  loginHref: "/sign-in";
};
```

- Sticky; `scrolled` adds `backdrop-filter: blur` + soft shadow.
- Desktop: links + ghost Log in + primary Log in.
- Mobile: hamburger; drawer from the **right**; `role="dialog"` (or equivalent) + backdrop; Escape and backdrop click close; focus trap recommended.
- Logo links to `/`.

### Hero

```ts
type HeroProps = {
  content: HeroContent; // data-model
};
```

- Left (or stacked): eyebrow pill, H1, subheading, two CTAs, trust row (icon + text × 3).
- Right / below: **DashboardMock** — div-based browser chrome; no external copyrighted images.

### FeatureGrid

Eight `FeatureCard`s. Breakpoints: 1 col default, 2 col `md`, 4 col `lg`. Card: icon in rounded square (terracotta/gold wash), title, description. Hover: translateY lift + border glow. `transition` 200–300ms.

### HowItWorks

Four steps; numbered circles; dashed/solid connector **horizontal on `lg+`**, vertical stack on small screens.

### Testimonials

```ts
type TestimonialCardProps = {
  testimonial: Testimonial;
};

type TestimonialSectionProps = {
  items: Testimonial[]; // length >= 3
};
```

Must export **`TestimonialCard`** as a reusable module. Carousel: prev/next buttons (`aria-label`s); autoplay optional; stop on reduced motion and when a control is focused.

### Pricing

```ts
type BillingPeriod = "monthly" | "yearly";

type PricingProps = {
  plans: Plan[];
  capabilities: PlanCapability[];
};
```

- Toggle: accessible `role="switch"` or two labeled buttons with `aria-pressed`.
- Price text MUST update with a short numeric/crossfade animation (disabled if reduced motion).
- Standard card: `popular` styles (border, scale ~1.02–1.04 desktop only, badge ribbon).
- Comparison: table with first column feature name, four plan columns, checkmarks (`aria-label="Included"`). Horizontal scroll on small screens. Caption or footnote: exact trial sentence.

### Footer

Dark background. Four conceptual blocks: brand, Quick Links, Resources, contact + social. Bottom bar: copyright year + Privacy + Terms.

---

## 4. Tokens (marketing scope)

| Token | Value |
|-------|--------|
| `--mkt-canvas` | `#FAF7F2` |
| `--mkt-ink` | `#1B242C` |
| `--mkt-muted` | `#5C656D` |
| `--mkt-primary` | `#C2622D` |
| `--mkt-accent` | `#C4A35A` |
| `--mkt-footer` | `#1B242C` |
| `--mkt-radius-card` | `1rem` (`rounded-xl`) to `1.25rem` (`rounded-2xl`) |
| `--mkt-shadow` | `0 8px 24px rgb(27 36 44 / 0.06)` |
| `--mkt-ease` | `220ms ease-out` (range 200–300ms) |

Apply via `[data-theme="marketing"]` on the marketing layout wrapper, **not** by overwriting `:root` wine/linen tokens used by the PWA.

---

## 5. SEO / document

`/` MUST export Next.js `metadata`:

- `title`: `Fashionista — Tailoring & Boutique Business Software` (or equivalent, must include Fashionista + tailor/boutique intent)
- `description`: truncated hero subheading

---

## 6. Out of contract

- No `/api` routes for plans, CMS, or public tracking.
- No payment checkout.
- No real social profile URLs until provided.
- No change to OTP, CRM, or offline sync contracts.
