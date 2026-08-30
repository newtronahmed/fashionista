---
description: "Task list for the Fashionista marketing site and atelier design system"
---

# Tasks: Fashionista Marketing Site & Atelier Design System

**Input**: Design documents from `/specs/002-marketing-design-system/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not TDD in the spec. plan.md requests Vitest for `yearlyInr` / copy shape and Playwright viewport + route checks — those appear after the content module and in Polish, not as failing-first story tests.

**Organization**: Tasks are grouped by user story so each increment is independently testable. Presentation-only: no API, schema, CMS, or billing.

**Increment rule**: Do not change OTP, CRM, or offline sync. Do not overwrite `:root` wine/linen PWA tokens. Marketing tokens live under `[data-theme="marketing"]`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Single Next.js app at repository root: `app/`, `components/`, `lib/`, `tests/` (per plan.md)
- Tokens / routes: `specs/002-marketing-design-system/contracts/marketing-ui.md`
- Copy / entities: `specs/002-marketing-design-system/data-model.md`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create marketing folders and TypeScript types so later tasks have a stable import surface

- [x] T001 Add marketing entity types (`NavItem`, `HeroContent`, `FeatureCard`, `HowItWorksStep`, `Testimonial`, `Plan`, `PlanCapability`, `SocialLink`) in lib/marketing/types.ts
- [x] T002 [P] Add a marketing route-group layout stub that only wraps `{children}` with `data-theme="marketing"` in app/(marketing)/layout.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Scoped tokens, static content source of truth, and marketing chrome primitives every story mounts

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Add `[data-theme="marketing"]` tokens (`--mkt-canvas` `#FAF7F2`, `--mkt-ink` `#1B242C`, `--mkt-primary` `#C2622D`, `--mkt-accent` `#C4A35A`, `--mkt-footer`, radius, soft shadow, 200–300ms ease) and section utilities without changing `:root` wine/linen in app/globals.css
- [x] T004 Implement exact-copy static modules (header/footer nav, hero, eight features + Lucide names, four steps, ≥3 testimonials including Radha, four INR plans, twelve capability rows all included, social placeholders) plus `yearlyInr` (`monthly * 10`) and INR format helper in lib/marketing/content.ts
- [x] T005 Add Vitest cases for `yearlyInr` (499→4990, 1499→14990) and required hero/plan/footnote strings in tests/unit/marketing-content.test.ts
- [x] T006 Add marketing-local button variants (`primary`, `ghost`, `outline`) with hover/active/focus-visible hooks in components/marketing/button.tsx
- [x] T007 Complete marketing layout (skip-to-content → `#hero`, no `TabBar`, Plus Jakarta already from root) in app/(marketing)/layout.tsx

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - Discover Fashionista on a Polished Landing Page (Priority: P1) 🎯 MVP

**Goal**: Unauthenticated visitors open `/` and see a terracotta atelier hero, sticky desktop nav, dashboard mock, and SEO metadata — then can reach `/sign-in`

**Independent Test**: Load `/` at phone and desktop widths; confirm exact hero copy, a CSS browser-chrome mock (not a real screenshot), sticky nav with Log in, and document title/description for tailors & boutiques

### Implementation for User Story 1

- [x] T008 [US1] Implement sticky desktop `MarketingNavbar` (Fashionista logo → `/`, header items from content, ghost Log in + primary Log in → `/sign-in`) in components/marketing/navbar.tsx
- [x] T009 [P] [US1] Implement stylized `DashboardMock` (browser chrome + fake dashboard widgets, no copyrighted images) in components/marketing/dashboard-mock.tsx
- [x] T010 [US1] Implement `Hero` (eyebrow pill, exact H1/subheading, primary Log in, secondary “See how it works” → `#how-it-works` with optional play icon, three trust items) composing `DashboardMock` in components/marketing/hero.tsx
- [x] T011 [US1] Replace the brand-lockup homepage with marketing composition (`Navbar` + `<main>` + `Hero` + `#hero`) and delete the old lockup in app/page.tsx — if `(marketing)/page.tsx` owns `/`, remove the conflicting `app/page.tsx` and put the landing in app/(marketing)/page.tsx
- [x] T012 [US1] Set SEO `metadata` title `Fashionista — Tailoring & Boutique Business Software` and description from the hero subheading in app/(marketing)/page.tsx (or app/page.tsx if `/` stays there). Do not change root PWA `theme-color` in app/layout.tsx

**Checkpoint**: US1 is demoable without features, pricing, footer pages, or motion polish

---

## Phase 4: User Story 2 - Evaluate Features, Process, and Social Proof (Priority: P1)

**Goal**: Visitors can scan eight feature cards, four how-it-works steps, and a testimonial carousel with exact copy

**Independent Test**: On `/`, find all eight features (Lucide icons per data-model), four numbered steps, and ≥3 testimonials including Radha; prev/next works

### Implementation for User Story 2

- [x] T013 [P] [US2] Implement Features section (`#features`, exact eyebrow/H2/subtext, 1/2/4-col grid, icon-in-rounded-square, hover lift + border-glow 200–300ms) in components/marketing/features.tsx
- [x] T014 [P] [US2] Implement How it Works (`#how-it-works`, exact copy, numbered circles, dashed connector horizontal on `lg+`, stacked on mobile) in components/marketing/how-it-works.tsx
- [x] T015 [P] [US2] Implement reusable `TestimonialCard` (emoji, quote, name, business, location) in components/marketing/testimonial-card.tsx
- [x] T016 [US2] Implement Testimonials section (`#testimonials`, exact eyebrow/H2/subtext, carousel prev/next, optional ~6s autoplay) using `TestimonialCard` in components/marketing/testimonials.tsx
- [x] T017 [US2] Mount Features, HowItWorks, and Testimonials below Hero on the landing page in app/(marketing)/page.tsx (or app/page.tsx)

**Checkpoint**: US1 + US2 — visitor can evaluate product story without pricing

---

## Phase 5: User Story 3 - Compare Plans and Choose (Priority: P1)

**Goal**: Four INR plans, monthly/yearly toggle with animated numbers, Popular Standard, comparison table, trial footnote, Choose → `/sign-in`

**Independent Test**: Toggle billing; Standard is highlighted; Choose hits `/sign-in`; twelve comparison rows; exact footnote

### Implementation for User Story 3

- [x] T018 [US3] Implement Pricing (`#pricing`, exact headings, accessible monthly/yearly toggle, four cards, Popular ribbon + scale on Standard, animated price between monthly and `yearlyInr`, Choose → `/sign-in`, comparison table with `aria-label="Included"` checks, exact trial footnote, horizontal scroll on small screens) in components/marketing/pricing.tsx
- [x] T019 [US3] Mount Pricing below Testimonials on the landing page in app/(marketing)/page.tsx (or app/page.tsx)

**Checkpoint**: Core conversion path (hero → pricing → sign-in) is complete

---

## Phase 6: User Story 4 - Navigate on Mobile and Reach Secondary Pages (Priority: P2)

**Goal**: Phone drawer, hash smooth-scroll, dark footer, and thin public routes that never 404

**Independent Test**: At ~375px open drawer, jump to Pricing, close drawer, open Footer → Privacy; `/track` and `/blog` return 200

### Implementation for User Story 4

- [x] T020 [US4] Add hamburger, right-side drawer (`role="dialog"`), backdrop, Escape/backdrop close, and the same links/CTAs as desktop in components/marketing/navbar.tsx
- [x] T021 [US4] Implement dark Footer (exact brand description, Quick Links, Resources, `support@fashionista.in`, `+91 99941 64140`, Instagram/Facebook/WhatsApp placeholders with accessible names, copyright + Privacy + Terms) in components/marketing/footer.tsx
- [x] T022 [US4] Apply `html { scroll-behavior: smooth }` under the marketing theme and ensure Solutions → `#how-it-works` in app/globals.css and lib/marketing/content.ts
- [x] T023 [US4] Render `Navbar` + `Footer` around all marketing children (landing + inner pages) in app/(marketing)/layout.tsx
- [x] T024 [P] [US4] Add Track your order page (no order data; CTA to `/sign-in`) in app/(marketing)/track/page.tsx
- [x] T025 [P] [US4] Add Blog empty-state page in app/(marketing)/blog/page.tsx
- [x] T026 [P] [US4] Add About Us page using footer brand description in app/(marketing)/about/page.tsx
- [x] T027 [P] [US4] Add Contact page (email + phone) in app/(marketing)/contact/page.tsx
- [x] T028 [P] [US4] Add Help Center placeholder + contact in app/(marketing)/help/page.tsx
- [x] T029 [P] [US4] Add short Privacy Policy stub (not Lorem) in app/(marketing)/privacy/page.tsx
- [x] T030 [P] [US4] Add short Terms stub (not Lorem) in app/(marketing)/terms/page.tsx

**Checkpoint**: Mobile nav and legal/support URLs work without the authenticated tab bar

---

## Phase 7: User Story 5 - Experience Crafted Motion and Accessible Polish (Priority: P2)

**Goal**: Scroll-reveal, navbar blur-on-scroll, button states, and `prefers-reduced-motion` so polish does not hide content

**Independent Test**: Scroll with motion on; repeat with reduced motion (content visible, no testimonial autoplay); tab through CTAs and see focus rings

### Implementation for User Story 5

- [x] T031 [US5] Implement `MarketingReveal` (IntersectionObserver, fade/slide-up 200–300ms, no-op when `prefers-reduced-motion`) in components/marketing/reveal.tsx
- [x] T032 [US5] Wrap section headers and cards with `MarketingReveal` in components/marketing/features.tsx, components/marketing/how-it-works.tsx, components/marketing/testimonials.tsx, and components/marketing/pricing.tsx
- [x] T033 [US5] Add navbar `scrolled` state (backdrop blur + soft shadow after leaving hero) in components/marketing/navbar.tsx
- [x] T034 [US5] Disable testimonial autoplay and price-number motion when `prefers-reduced-motion: reduce` in components/marketing/testimonials.tsx and components/marketing/pricing.tsx
- [x] T035 [US5] Verify marketing buttons, feature cards, and footer links have distinct hover/active/`focus-visible` styles and ≥44px targets in app/globals.css and components/marketing/button.tsx

**Checkpoint**: Motion and a11y polish apply across all prior sections

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Automated checks, copy audit, narrow viewports, PWA isolation

- [x] T036 Add Playwright coverage for `/` at 375×812 and 1280×720 (H1 + pricing visible), reduced-motion content visible, and 200s for `/track` `/blog` `/privacy` `/terms` in tests/e2e/marketing-landing.spec.ts
- [x] T037 [P] Confirm `:root` brand `#8F2D56` / canvas and `themeColor` in app/layout.tsx are unchanged so designer/customer shells are not terracotta
- [x] T038 Fix 320–360px stacking (hero CTAs, one-col features, stacked plans, comparison table overflow) in components/marketing/hero.tsx, components/marketing/features.tsx, and components/marketing/pricing.tsx
- [x] T039 Run the copy and interaction audit in specs/002-marketing-design-system/quickstart.md and fix any FR-002 mismatches in lib/marketing/content.ts

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — **BLOCKS** all user stories
- **User stories (Phases 3–7)**: All depend on Foundational
  - Sequential default: US1 → US2 → US3 → US4 → US5 (same `page.tsx` / navbar)
  - Parallel only if different people own different files after US1 lands the page shell
- **Polish (Phase 8)**: After the stories you intend to ship

### User Story Dependencies

- **User Story 1 (P1)**: After Phase 2 — no other stories. **MVP**
- **User Story 2 (P1)**: After US1 page shell exists (mounts below Hero)
- **User Story 3 (P1)**: After US1 page shell; can start in parallel with US2 if Pricing is a separate file
- **User Story 4 (P2)**: After US1 navbar exists (drawer extends it); footer + routes can start once layout is stable
- **User Story 5 (P2)**: After US2–US3 sections exist to wrap; navbar scroll state needs US1 navbar

### Within Each User Story

- Content module before components that import it
- Isolated section component before mounting on the landing page
- Desktop nav before mobile drawer (same file — do not parallelize T008 and T020)

### Parallel Opportunities

- T002 with T001 once types path is known; T009 with T008 (different files)
- T013, T014, T015 in parallel after Phase 2
- T024–T030 (secondary pages) in parallel after T023 chrome
- T037 with T036 (different files)

---

## Parallel Example: User Story 2

```bash
# After Phase 2 + US1 page shell:
Task: "Implement Features section in components/marketing/features.tsx"
Task: "Implement How it Works in components/marketing/how-it-works.tsx"
Task: "Implement TestimonialCard in components/marketing/testimonial-card.tsx"
# Then:
Task: "Implement Testimonials carousel in components/marketing/testimonials.tsx"
Task: "Mount Features, HowItWorks, Testimonials in app/(marketing)/page.tsx"
```

---

## Parallel Example: User Story 4 inner pages

```bash
Task: "Add Track page in app/(marketing)/track/page.tsx"
Task: "Add Blog page in app/(marketing)/blog/page.tsx"
Task: "Add About page in app/(marketing)/about/page.tsx"
Task: "Add Contact page in app/(marketing)/contact/page.tsx"
Task: "Add Help page in app/(marketing)/help/page.tsx"
Task: "Add Privacy page in app/(marketing)/privacy/page.tsx"
Task: "Add Terms page in app/(marketing)/terms/page.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Hero copy, mock UI, Log in → `/sign-in`, SEO tags
5. Demo if ready

### Incremental Delivery

1. Setup + Foundational → tokens + `content.ts`
2. US1 → conversion hero (MVP)
3. US2 → proof/features
4. US3 → pricing (full conversion loop)
5. US4 → mobile + legal/support URLs
6. US5 → motion/a11y
7. Polish → Playwright + quickstart audit

### Parallel Team Strategy

1. Team finishes Setup + Foundational together
2. Dev A: US1 page shell, then US4 drawer/footer
3. Dev B: US2 sections (after `page.tsx` exists)
4. Dev C: US3 pricing (after `page.tsx` exists)
5. One owner for US5 (touches many section files)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete work
- [Story] label maps task to spec user stories
- Exact copy lives in `lib/marketing/content.ts` — do not paraphrase
- Yearly = 10 × monthly INR
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
- Avoid: Framer Motion, shadcn, CMS, payment checkout, public order APIs, global `:root` rebrand
