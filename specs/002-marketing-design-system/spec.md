# Feature Specification: Fashionista Marketing Site & Atelier Design System

**Feature Branch**: `002-marketing-design-system`

**Created**: 2026-08-29

**Status**: Draft

**Input**: User description: Public marketing landing with a warm craft-oriented design system (terracotta/amber, charcoal text, off-white canvas), sectioned conversion page (navbar through footer), pricing, testimonials, and componentized marketing UI — “Stripe meets a tailoring atelier.”

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover Fashionista on a Polished Landing Page (Priority: P1)

A tailor or boutique owner who is not signed in opens the public homepage and immediately understands what Fashionista is, who it is for, and how to start — without seeing a generic AI-template layout.

**Why this priority**: The current public `/` page is a brand lockup with a single CTA. Conversion copy, trust signals, and product proof live nowhere a first-time visitor can scan.

**Independent Test**: An unauthenticated visitor loads `/` on a phone and a desktop viewport, reads the exact hero copy, sees a stylized dashboard mock (not a copyrighted screenshot), and can reach sign-in from the primary CTA.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor on `/`, **When** the page loads, **Then** they see a sticky navbar with the “Fashionista” logo, links (Features, Solutions, Testimonials, Pricing, Track your order, Blog), a ghost “Log in” control, and a primary CTA.
2. **Given** the hero, **When** visible, **Then** it shows the pill “🧵 Built for Tailors & Boutiques”, the H1 “Manage Your Tailoring & Boutique Business with Ease”, the specified subheading, primary “Log in”, secondary “See how it works”, and a trust row: “30-day free trial”, “No credit card required”, “Cancel anytime”.
3. **Given** the hero visual, **When** rendered, **Then** it is a styled mock UI with a browser-chrome frame (placeholder cards/charts), not a real third-party screenshot.
4. **Given** document metadata, **When** the page is inspected, **Then** `<title>` and meta description describe Fashionista for tailors and boutique owners (not generic placeholder text).

---

### User Story 2 - Evaluate Features, Process, and Social Proof (Priority: P1)

A visitor scrolls the page (or uses nav anchors) to understand capabilities, onboarding steps, and peer sentiment before considering price.

**Why this priority**: Feature and trust content is what turns a headline into a product decision; it can ship without a billing backend.

**Independent Test**: A tester can locate all eight feature cards, four how-it-works steps, and at least two distinct testimonial cards with the specified copy structure, using only the public page.

**Acceptance Scenarios**:

1. **Given** the Features section, **When** viewed, **Then** eyebrow is “Features”, H2 is “Everything You Need to Run Your Business”, subtext is “Powerful tools designed specifically for tailors and boutique owners”, and eight cards appear in a responsive grid (stacked on phone, 2 columns tablet, 4 columns desktop) with Lucide icons, titles, and the exact one-sentence descriptions provided.
2. **Given** a feature card, **When** the pointer hovers (or keyboard focus applies on desktop), **Then** the card lifts slightly and shows a soft border-glow; transitions complete in 200–300ms.
3. **Given** How it Works, **When** viewed, **Then** eyebrow/H2/subtext match the brief, and four numbered steps (Sign Up, Set Up Shop, Take Orders, Grow Business) appear with the exact descriptions, connected by a line on desktop and stacked on mobile.
4. **Given** Testimonials, **When** viewed, **Then** a reusable testimonial card shows avatar/emoji, quote, name, and business + location; at least three sample entries exist (including 😊 / “The application is fantastic” / Radha / Tailoring & Boutique, Madurai); the visitor can move between items via prev/next and/or auto-advance.

---

### User Story 3 - Compare Plans and Choose (Priority: P1)

A visitor compares four INR plans, toggles monthly vs yearly, sees which plan is Popular, and understands feature coverage during trial.

**Why this priority**: Transparent pricing is a stated conversion requirement; static plan content is enough without a payment processor.

**Independent Test**: A tester toggles billing period, sees Popular highlighting on Standard, clicks Choose (reaches sign-in or an equivalent start path), and reads the comparison table plus trial footnote.

**Acceptance Scenarios**:

1. **Given** Pricing, **When** viewed, **Then** copy is “Simple, Transparent Pricing” / “Get started today, no credit card required”, with a monthly/yearly toggle and four cards: Basic Tailoring ₹499/month, Basic Boutique ₹699/month, Standard ₹999/month (Popular), Pro ₹1,499/month, each with a “Choose” CTA.
2. **Given** the Standard card, **When** rendered, **Then** it is visually emphasized (colored border, slight scale, Popular badge/ribbon) relative to the other three.
3. **Given** the billing toggle, **When** the visitor switches monthly ↔ yearly, **Then** displayed prices animate between the two period values (not an instant hard cut with no transition).
4. **Given** the comparison table, **When** viewed, **Then** rows exist for Dashboard, Measurements, Customers, Orders, Invoice, POS, Tailoring Inventory, Boutique (Products), Reminders, Payroll, Expense Tracker, Gallery across all four plans, using checkmarks for availability as defined in this spec’s assumptions.
5. **Given** the pricing footnote, **When** visible, **Then** it reads “All plans include full access to every feature during the 30-day trial.”

---

### User Story 4 - Navigate on Mobile and Reach Secondary Pages (Priority: P2)

A visitor on a small phone uses a hamburger + slide-in drawer, follows footer/legal links, and reaches Track/Blog placeholders without dead ends.

**Why this priority**: Constitution requires phone-first verification; secondary URLs must not 404 even if content is thin.

**Independent Test**: At ~375px width, open the drawer, jump to Pricing via in-page link, close the drawer, and open Footer → Privacy Policy.

**Acceptance Scenarios**:

1. **Given** a viewport below the desktop nav breakpoint, **When** the visitor opens the menu, **Then** a hamburger reveals a drawer sliding in from the right with a backdrop overlay, the same links and CTAs as desktop, and a clear close control.
2. **Given** in-page nav items (Features, Solutions, Testimonials, Pricing), **When** activated, **Then** the page smooth-scrolls to the matching section (Solutions maps to How it Works).
3. **Given** “Track your order” or “Blog”, **When** activated, **Then** the visitor lands on a dedicated public page that explains the next step (sign in to track; blog coming / empty list) — not a 404.
4. **Given** the footer, **When** viewed, **Then** it uses a dark charcoal/navy background, brand column copy, Quick Links, Resources, contact (`support@fashionista.in`, `+91 99941 64140`), social placeholders (Instagram, Facebook, WhatsApp), copyright, Privacy Policy, and Terms.

---

### User Story 5 - Experience Crafted Motion and Accessible Polish (Priority: P2)

A visitor perceives premium, purpose-built craft (tokens, spacing, hover/focus) without motion that harms accessibility or mobile performance.

**Why this priority**: Differentiates from generic templates; must still respect reduced motion and touch targets.

**Independent Test**: Scroll the page with motion enabled (section headers/cards fade/slide up); repeat with `prefers-reduced-motion: reduce` and confirm content is visible without required animation. Tab through CTAs and confirm visible focus.

**Acceptance Scenarios**:

1. **Given** a visitor who scrolls, **When** a section header or card enters the viewport, **Then** a subtle fade/slide-up reveal runs (~200–300ms) unless reduced motion is requested.
2. **Given** the sticky navbar, **When** the visitor scrolls past the hero, **Then** the bar gains background blur and a soft shadow.
3. **Given** any button, **When** hovered, pressed, or focused, **Then** the state is visually distinct and keyboard-focus is visible.
4. **Given** `prefers-reduced-motion: reduce`, **When** the page is used, **Then** auto-scrolling testimonials pause or step instantly, price changes do not rely on motion, and content is fully readable without waiting for entrance animations.

---

### Edge Cases

- What happens when JavaScript is slow or disabled? Core copy, links to `/sign-in`, and section content MUST remain readable (progressive enhancement for drawer, carousel autoplay, and scroll-reveal).
- What happens at 320–360px width? Hero CTAs stack; feature grid is one column; pricing cards stack; comparison table scrolls horizontally rather than overflowing the viewport.
- What happens if the visitor is already authenticated? “Log in” / primary CTAs MAY continue to `/sign-in` (which should send them onward) or to role home — same as existing auth routes; marketing MUST NOT invent a second session system.
- What happens when yearly is selected? Prices MUST use the published yearly formula (see Assumptions); no invented per-plan discounts beyond that formula.
- What happens if a footer social icon is tapped? Placeholder links MUST not claim live official profiles that do not exist; use `#` with accessible names or documented placeholder URLs.
- What happens to the existing authenticated PWA look? This feature MUST NOT require restyling CRM/order/measurement screens as a marketing template.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST replace the public homepage (`/`) with the full marketing layout: sticky navbar, hero, features, how it works, testimonials, pricing, footer.
- **FR-002**: System MUST use the exact marketing copy specified in the product brief (no Lorem Ipsum; no paraphrasing of headlines, feature blurbs, steps, pricing names, or the trial footnote).
- **FR-003**: System MUST implement a marketing design system: terracotta/amber primary (e.g. `#C2622D`), deep charcoal/navy text, warm off-white canvas (`#FAF7F2`), soft gold/thread accent for Popular badges and emphasis CTAs, generous section padding on large screens (`py-20`/`py-24` equivalent), `rounded-xl`/`rounded-2xl` cards and buttons, and subtle elevation shadows (no harsh drop shadows).
- **FR-004**: System MUST load a clean geometric sans for marketing headings at bold weights and a readable sans for body (Plus Jakarta Sans is acceptable for both; Inter or Sora MAY be used for headings if a second family is justified).
- **FR-005**: System MUST componentize the marketing page into at least: Navbar, Hero, Features, HowItWorks, Testimonials (`TestimonialCard` reusable), Pricing, Footer.
- **FR-006**: Navbar MUST be sticky; on scroll it MUST add backdrop blur and a soft shadow; desktop shows full links + Log in + primary CTA; mobile collapses to a hamburger and a right-side slide-in drawer with overlay.
- **FR-007**: In-page nav MUST smooth-scroll to section ids; “Solutions” MUST target How it Works.
- **FR-008**: Feature cards MUST use Lucide icons: Ruler (Measurements), Package (Orders), Receipt (Invoicing), CreditCard (POS), Boxes (Tailoring Inventory), ShoppingBag (Product Management), BarChart3 (Stock Management), Image (Gallery).
- **FR-009**: Testimonials MUST be a reusable `TestimonialCard` with emoji/avatar, quote, name, business name, and location; at least three entries; prev/next and/or auto-advance.
- **FR-010**: Pricing MUST include a monthly/yearly toggle that animates numeric prices; four plan cards with Choose CTAs; Standard marked Popular; a comparison table for the twelve listed capabilities; the exact trial footnote.
- **FR-011**: Choose / Log in / primary hero CTA MUST route into the existing sign-in flow (`/sign-in`) unless the visitor is already in an authenticated session handled by current auth.
- **FR-012**: Secondary “See how it works” MUST scroll to How it Works (play icon allowed); it MUST NOT embed a copyrighted video or screenshot.
- **FR-013**: System MUST provide public routes (or equivalent) for Track your order, Blog, About Us, Contact, Help Center, Privacy Policy, and Terms that do not 404; thin placeholder content is allowed where a CMS or helpdesk does not exist.
- **FR-014**: Footer MUST display `support@fashionista.in` and `+91 99941 64140` and social icon placeholders.
- **FR-015**: Marketing motion MUST use 200–300ms transitions; scroll-reveal on section entrance; respect `prefers-reduced-motion`.
- **FR-016**: Page MUST set a specific `<title>` and meta description for SEO aligned with tailors and boutique owners.
- **FR-017**: Marketing visual tokens MUST be scoped so authenticated app chrome can keep the existing workshop (linen/wine) language until a later product-wide rebrand is specified.
- **FR-018**: Comparison table MUST show all twelve rows; availability per plan follows the assumption table in this spec (all checkmarks during trial is communicated by the footnote; paid-plan checkmarks are full-access for listed rows unless a later pricing spec differentiates).

### Key Entities

- **Marketing Page**: The public conversion document composed of ordered sections and global chrome (nav/footer).
- **Plan**: Named commercial offering with monthly INR price, yearly display amount, Popular flag, and Choose action.
- **Feature Card**: Icon, title, one-sentence description for a capability highlight (marketing-only; not a live product toggle).
- **How-it-Works Step**: Number, title, description in a four-step sequence.
- **Testimonial**: Quote plus attribution (name, business, location) and optional emoji avatar.
- **Plan Capability Row**: Named feature in the comparison matrix and presence across the four plans.
- **Marketing Nav Item**: Label, target (hash or route), and placement (header, footer column).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An unauthenticated tester can find pricing and complete a path to the existing sign-in screen in under 60 seconds from first paint on a phone.
- **SC-002**: At 375px and 1280px, all seven primary regions (nav, hero, features, how it works, testimonials, pricing, footer) are complete — no overlapping chrome, no truncated H1, no unreachable Choose buttons.
- **SC-003**: 100% of specified marketing strings (hero, eight features, four steps, pricing names/amounts, footnote, footer description and contacts) match the brief in a copy audit.
- **SC-004**: With reduced motion enabled, no content remains invisible waiting for an animation; testimonial autoplay does not continue.
- **SC-005**: Keyboard-only navigation can open the mobile menu (when shown), reach Log in and Choose, and move through the comparison table without a mouse.
- **SC-006**: Lighthouse-style accessibility checks on `/` report no contrast failures on body text vs `#FAF7F2` or footer text vs the dark footer (WCAG AA for normal text).
- **SC-007**: First-time visitors never see copyrighted product screenshots or Lorem Ipsum on `/`.

## Assumptions

- This increment is **marketing presentation plus static content**, not a billing, CMS, or public order-tracking backend.
- Yearly display = **10 × monthly price** (two months free), shown as a yearly total and/or equivalent per-month; monthly amounts remain the source of truth from the brief.
- Comparison matrix: **all four plans show checkmarks for all twelve rows** in this increment; differentiation is communicated by plan name/price/Popular, and the trial footnote states full feature access for 30 days. A future pricing spec MAY introduce plan limits.
- “Track your order” is a public helper page that directs visitors to sign in; it does not expose orders without authentication (privacy).
- Blog is a listing page that may be empty; no editorial CMS.
- Testimonials are **illustrative samples** for layout (including the Radha quote); they are not claimed as independently verified reviews in legal copy.
- INR on the marketing page is an explicit product-owner display choice for this surface; in-app currency remains GH¢ per constitution until a localization epic says otherwise.
- Authenticated PWA screens keep the current Stitch Ledger tokens; only public marketing layouts adopt terracotta/atelier tokens in this increment.
- No Framer Motion / extra animation library required if CSS + Intersection Observer meet the motion brief.
- Primary CTA in the navbar may reuse “Log in” or a stronger start label visually as primary; copy for the solid navbar button should remain consistent with “Log in” plus one primary emphasis control as specified (ghost Log in + primary CTA — primary MAY also say Log in or Get started if both are specified; **this spec uses ghost “Log in” and primary “Log in” as given**, both targeting `/sign-in`).
- Social profile URLs are placeholders until brand accounts are provided.
- “About Us” and “Contact” / “Contact Us” / “Help Center” are thin static pages using the same marketing chrome, not a new app shell.
