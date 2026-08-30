# Implementation Plan: Fashionista Marketing Site & Atelier Design System

**Branch**: `002-marketing-design-system` | **Date**: 2026-08-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-marketing-design-system/spec.md`  
**User request**: Warm craft-oriented public marketing site (“Stripe meets a tailoring atelier”) with terracotta/amber tokens, full landing sections, and componentized marketing UI.

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Replace the brand-lockup public homepage with a **conversion landing page** (sticky nav through dark footer) and a **scoped marketing design system**: terracotta primary (`#C2622D`), charcoal-navy ink, warm canvas (`#FAF7F2`), gold accent, Plus Jakarta Sans, soft radii/shadows, and 200–300ms motion.

Technical approach: a Next.js **`(marketing)` route group** with its own layout (`data-theme="marketing"`), static content modules matching [data-model.md](./data-model.md), and section components under `components/marketing/`. No billing API, CMS, or public order tracker. Choose/Log in continue to existing `/sign-in`. Authenticated PWA **keeps** Stitch Ledger tokens from `001-fashionista-mvp`.

See [research.md](./research.md) for tokens, yearly = 10× monthly, motion without Framer, and SEO vs PWA `theme-color`.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 22 LTS; Next.js App Router (React 19)

**Primary Dependencies**: Next.js, React, Tailwind CSS v4, `next/font` (Plus Jakarta Sans), lucide-react. No Framer Motion, no shadcn/Radix, no CMS.

**Storage**: N/A for marketing content (typed modules). App Postgres/OTP/S3 unchanged.

**Testing**: Vitest for content helpers (yearly price, copy module shape). Playwright: `/` at 375×812 and 1280×720; reduced-motion smoke; secondary routes return 200.

**Target Platform**: Public web (mobile-first verification, then desktop editorial). iOS Safari and Android Chrome plus desktop browsers.

**Project Type**: Full-stack Next.js app; this increment is **public presentation + static routes**.

**Performance Goals**: `/` LCP from self-hosted font + CSS mock (no hero photo). Motion ≤300ms. Drawer and carousel MUST not block first contentful paint of headline.

**Constraints**:
- Constitution I: design/QA phone viewport before desktop 4-col / `py-24`
- Constitution II: no unauthenticated order data on `/track`
- Constitution III: CTAs must not add extra steps before existing OTP sign-in
- Constitution V: no new animation/CMS/billing stack
- Do not overwrite `:root` wine/linen tokens used by the PWA
- Exact copy from the brief (FR-002)
- WCAG AA contrast on canvas and footer

**Scale/Scope**: 1 full landing page; ~7 section components; ~6 thin public pages; 4 plans × 12 comparison rows; 3+ testimonials; 0 new API routes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Mobile-First PWA Delivery | Phone layouts, 44px targets, drawer, then desktop polish | PASS — hamburger/drawer required; desktop 4-col is enhancement |
| II. Privacy by Design | No new PII harvest; no public order leak | PASS — Track page requires sign-in; testimonials are samples |
| III. Designer Workflow Speed | Marketing MUST NOT slow in-app flows | PASS — in-app UI tokens unchanged; CTAs use `/sign-in` |
| IV. Offline-Tolerant Reliability | Marketing is static; app sync unchanged | PASS — no new mutations; static `/` cacheable |
| V. Simplicity Over Premature Scale | No CMS, payments, or extra UI kit | PASS — static modules + CSS/IO motion |

**INR on marketing vs GH¢ in-app**: Explicit product-owner copy for this **surface only**; operations currency in the PWA is unchanged. Not a silent constitution rewrite.

**Post-Phase 1 re-check**: PASS — [contracts/marketing-ui.md](./contracts/marketing-ui.md) adds no HTTP surface, scopes tokens, and keeps comparison/pricing static. Dual theme is recorded in Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/002-marketing-design-system/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── marketing-ui.md
└── tasks.md              # Phase 2 (/speckit-tasks) — not created here
```

### Source Code (repository root)

```text
app/(marketing)/
├── layout.tsx            # data-theme="marketing", nav+footer chrome
├── page.tsx              # landing composition
├── track/page.tsx
├── blog/page.tsx
├── about/page.tsx
├── contact/page.tsx
├── help/page.tsx
├── privacy/page.tsx
└── terms/page.tsx

app/page.tsx              # re-export or replace with marketing landing
app/globals.css           # [data-theme="marketing"] token block only

components/marketing/
├── navbar.tsx
├── hero.tsx
├── dashboard-mock.tsx
├── features.tsx
├── how-it-works.tsx
├── testimonial-card.tsx
├── testimonials.tsx
├── pricing.tsx
├── footer.tsx
└── reveal.tsx            # optional IntersectionObserver wrapper

lib/marketing/
└── content.ts            # typed static content (plans, features, quotes)

tests/unit/
└── marketing-content.test.ts

tests/e2e/
└── marketing-landing.spec.ts
```

**Structure Decision**: Single Next.js app. Marketing is a **route group + component folder**, not a second package. Keep `app/page.tsx` as `/` entry (implementation may move the landing into `(marketing)/page.tsx` if the group can own `/` without breaking auth routes).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Two visual token sets (marketing vs PWA) | Owner brief is terracotta atelier; 001 in-app UI is linen/wine and phone-dense | One global rebrand would break 001 UI contract and workshop density |
