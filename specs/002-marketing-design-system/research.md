# Research: Fashionista Marketing Site & Atelier Design System

**Feature**: `002-marketing-design-system`  
**Date**: 2026-08-29

## 1. Marketing vs authenticated app visual systems

**Decision**: Scope terracotta/atelier tokens to **public marketing layouts** (`/` plus thin public pages). Keep the existing Stitch Ledger tokens (cool linen `#EEF0EA`, wine `#8F2D56`, Fraunces wordmark) on authenticated PWA chrome until a separate product-wide rebrand.

**Rationale**: Spec 001 already shipped a phone-first workshop UI and explicitly rejected a warm-cream/terracotta cluster for in-app density. Constitution I still requires marketing to be **verified on mobile first**, but converting CRM lists to py-24 editorial sections would harm Designer Workflow Speed (III). Dual palettes with a layout-level scope (`data-theme="marketing"` or a route-group layout) is the smallest split.

**Alternatives considered**:
- Global token swap to terracotta — would regress 001 UI contract (`theme-color`, tab bar, ledger cards).
- Keep 001 lockup landing forever — fails this feature’s conversion brief.
- Full design-system package (tokens + themed primitives for every app screen) — premature scale (V).

---

## 2. Color, type, radius, shadow

**Decision**:
- Canvas `#FAF7F2`, text `#1B242C` (charcoal-navy), primary `#C2622D`, primary-hover slightly darker (~`#A85224`), accent gold `#C4A35A` for Popular/thread highlights, footer `#1B242C` (or `#15202B`) with `#FAF7F2` text.
- Headings and body: **Plus Jakarta Sans** via existing `next/font` (bold 700 headings; 400/500 body). Do **not** add Inter or Sora in this increment (third webfont + CLS risk). Do **not** use Fraunces on marketing headings (serif + terracotta reads as generic “luxury template”).
- Cards/buttons: `rounded-xl` / `rounded-2xl`; shadow `0 8px 24px rgba(27, 36, 44, 0.06)` (and a slightly stronger hover), never 12px+ opaque black drops.
- Section vertical rhythm: `py-16` phone, `py-20`/`py-24` `md+`.

**Rationale**: User-specified craft/SaaS feel; Plus Jakarta is already self-hosted and listed in the brief. One family at two weights is enough contrast if size, tracking, and color do the rest.

**Alternatives considered**:
- Sora headings + Jakarta body — extra font file for marginal character.
- Keep Fraunces on H1 — fights “geometric sans” brief.
- Wine primary on marketing — consistent with PWA but ignores the terracotta brief.

---

## 3. Motion implementation

**Decision**: CSS transitions 200–300ms (`ease-out`) for hover/focus/navbar. Scroll-reveal via `IntersectionObserver` + a small client wrapper (`MarketingReveal`) adding a class; `@media (prefers-reduced-motion: reduce)` disables entrance and testimonial autoplay. **No Framer Motion.** Testimonial carousel: CSS scroll-snap + prev/next; autoplay interval ~6s paused on hover, focus, and reduced motion.

**Rationale**: Constitution V and existing `globals.css` already use CSS motion. A new animation library is unjustified for section fades.

**Alternatives considered**:
- Framer Motion — bundle cost, another dependency.
- AOS/ScrollReveal CDN — extra script, privacy, FOUC.
- Server-only static page with zero JS — drawer, toggle, carousel, and reveal would be weaker; hydrate only marketing islands.

---

## 4. Yearly prices (not specified in the brief)

**Decision**: Yearly amount = **10 × monthly INR** (two months free). Toggle animates the visible number (integer rupees) between monthly and yearly totals; show period label “/month” vs “/year” (and optional “billed annually” helper).

**Rationale**: Brief gave only monthly figures. A 10× year is a standard SaaS default and is documented in the spec so implementation is not invented per card.

**Alternatives considered**:
- 12× with no discount — toggle would feel pointless.
- Wait for sales — would leave NEEDS CLARIFICATION; owner copy is enough to ship static marketing.

---

## 5. Plan comparison matrix

**Decision**: All twelve rows show a checkmark on all four plans in this increment. Differentiation is price + Popular + plan names. Trial footnote remains the legal/product truth for 30-day full access.

**Rationale**: Brief listed rows but not per-plan limits. Inventing “Basic has no POS” would contradict the footnote and unstated product truth.

**Alternatives considered**:
- Guessed feature gating — high regret if sales disagrees.
- Hide the table until a pricing epic — fails FR-010.

---

## 6. Secondary routes (Blog, Track, legal, About, Contact, Help)

**Decision**: Next.js App Router pages under a marketing route group, e.g. `app/(marketing)/`, sharing `MarketingNavbar` + `MarketingFooter`. Thin static content; Track page explains sign-in is required (privacy). Blog is an empty-state list. No CMS, no public order API.

**Rationale**: Nav must not 404. Constitution II forbids exposing orders without auth.

**Alternatives considered**:
- Hash-only fake links — poor SEO and broken “Track your order”.
- Headless CMS — out of scope (V).

---

## 7. Component and icon strategy

**Decision**: New files under `components/marketing/`. Reuse `Button` only if variants can sit on marketing tokens without restyling app buttons globally; otherwise marketing-local `MarketingButton` using the same API shape (`primary` | `ghost` | `outline`). Icons: `lucide-react` as specified (Ruler, Package, Receipt, CreditCard, Boxes, ShoppingBag, BarChart3, Image). Hero mock: CSS/HTML “browser chrome” + fake dashboard widgets.

**Rationale**: Matches output requirements; Lucide already in `package.json`.

**Alternatives considered**:
- shadcn/Radix marketing kit — extra primitives, fights 001 “no component-library migration”.
- Inline SVGs — duplicate Lucide.

---

## 8. SEO

**Decision**: Route-level `metadata` on the marketing layout/page. Title: `Fashionista — Tailoring & Boutique Business Software`. Description: one sentence from hero subheading (trimmed to ~155 characters). `theme-color` on marketing layout MAY be `#C2622D` without changing authenticated `layout.tsx` if nested layouts override viewport; if Next.js merges to a single root viewport, **keep root `theme-color` wine for installed PWA** and set marketing-only metadata title/description on `/` so home-screen install chrome stays familiar.

**Rationale**: PWA `theme-color` is part of 001 contract; title/description on `/` is the SEO surface visitors share.

**Alternatives considered**:
- Change global theme-color to terracotta — shifts installed PWA browser chrome.
- Generic “Fashionista” title only — fails FR-016.

---

## 9. Currency dual-display

**Decision**: Marketing shows **₹** as specified. In-app reports stay **GH¢**. No converter, no geo-IP pricing.

**Rationale**: Explicit owner copy vs constitution Ghana-first operations. Documented as a surface split, not a silent constitution override of in-app money.

**Alternatives considered**:
- Replace INR with GH¢ on marketing — contradicts the brief.
- Dual-currency toggle — extra product work, no spec.

---

## 10. Navbar primary CTA duplication

**Decision**: Ghost **Log in** and solid **Log in** both go to `/sign-in` (brief). Primary may use gold-accent or terracotta fill to distinguish from ghost. “See how it works” is the only secondary hero action.

**Rationale**: Follow specified labels; avoid inventing “Start free trial” unless copy is added later.

**Alternatives considered**:
- Primary “Get started” — clearer but not in the brief.
