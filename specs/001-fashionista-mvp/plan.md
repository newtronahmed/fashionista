# Implementation Plan: Fashionista MVP Platform — Mobile-First UI Shell

**Branch**: `001-fashionista-mvp` | **Date**: 2026-08-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-fashionista-mvp/spec.md`  
**User request**: Create a modern, sleek, mobile-first, intuitive UI for the existing application.

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Fashionista already ships the six MVP pillars (auth, CRM, orders, payments,
measurements, social, notifications, offline sync) as a Next.js PWA. This
planning increment restyles that product into a **modern, sleek, phone-first
atelier UI** without changing APIs or the domain model.

Technical approach: a tokenized design system in CSS + Tailwind, `next/font`
typography, Lucide icons, a shared primitive kit, thumb-reach tab navigation
with active states, glanceable designer/customer homes, a horizontal
one-tap stage tracker, and always-visible financial tiles. Desktop remains a
responsive companion, not a separate admin.

Prior architecture (Postgres, Drizzle, OTP, IndexedDB queue, Web Push) is
unchanged. See [research.md](./research.md) §1–11 for platform decisions and
§12–20 for UI decisions.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 22 LTS; Next.js App Router
(React 19)

**Primary Dependencies**: Next.js, React, Tailwind CSS v4, `next/font`
(Plus Jakarta Sans + Fraunces), lucide-react, existing Drizzle/Zod/Serwist
stack. No new UI framework (no shadcn/Radix/MUI).

**Storage**: Unchanged — PostgreSQL + IndexedDB + S3-compatible media. UI
reads existing queries and route handlers.

**Testing**: Existing Vitest + Playwright. This increment adds viewport and
empty-state visual checks in Playwright (375×812 and 390×844) plus
`prefers-reduced-motion` smoke. No new domain unit tests required.

**Target Platform**: Installable PWA; **design and verify at 360–430px first**,
then 768px+ companion. iOS Safari and Android Chrome are the primary browsers.

**Project Type**: Full-stack web application (single Next.js deployable);
this increment is **presentation-only**.

**Performance Goals**: Customer/order lists interactive within 3s on mid-range
phones (SC-004); fonts subsetted and non-blocking; no layout shift from
webfonts (`size-adjust` / fallback metrics); tab/press feedback ≤200ms;
stage advance remains optimistic (&lt;300ms to UI).

**Constraints**:
- Constitution I: mobile UX before desktop polish; 44×44px minimum targets
- Constitution III: one primary CTA per empty/list screen; one-tap stage
- Constitution IV: offline banner + pending/synced badges stay first-class
- Constitution V: no component-library migration; no dark-mode or
  configurable themes in this increment
- Privacy copy on contact import must remain exact (FR-005)
- Safe-area insets for notched/home-indicator devices
- English copy; GH¢ / +233 formatting unchanged

**Scale/Scope**: ~26 existing routes restyled; ~12 shared primitives;
5-tab designer IA and 5-tab customer IA; no new product features

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Mobile-First PWA Delivery | Phone-first layouts, thumb nav, installable shell | PASS — tab bar, 360px-first tokens, safe areas |
| II. Privacy by Design | No new PII surfaces; keep consent copy | PASS — UI only; contact-import copy unchanged |
| III. Designer Workflow Speed | One-tap stage; inline money; single empty CTA | PASS — sticky stage CTA; 2×2 finance tiles |
| IV. Offline-Tolerant Reliability | Pending/synced/offline visible | PASS — banner + badges in shell contract |
| V. Simplicity Over Premature Scale | No extra framework or theme engine | PASS — in-house primitives + two fonts |

**Post-Phase 1 re-check**: PASS — [contracts/ui.md](./contracts/ui.md) and
the UI view model add no backend surface, no dark-mode engine, and no
native shell. Complexity remains a restyle of the existing App Router tree.

## Project Structure

### Documentation (this feature)

```text
specs/001-fashionista-mvp/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (platform + UI)
├── data-model.md        # Phase 1 output (domain + UI view model)
├── quickstart.md        # Phase 1 output (incl. UI validation)
├── contracts/
│   ├── http-api.md
│   ├── offline-sync.md
│   └── ui.md            # Screen / primitive / interaction contracts
└── tasks.md             # Phase 2 output (/speckit-tasks — not this command)
```

### Source Code (repository root)

```text
app/                          # Existing routes — restyle in place
├── (auth)/                   # Sign-in, verify, role, onboarding
├── (designer)/               # CRM, orders, reports
├── (customer)/               # Customer home, measurements
├── (social)/                 # Feed, profiles, new post
├── settings/                 # Hub, business, notifications, export
├── api/                      # Unchanged
├── globals.css               # Design tokens + utility layers
├── layout.tsx                # Fonts, theme-color, PWA shell
└── manifest.ts               # theme_color / background_color aligned

components/
├── ui/                       # Shared primitives (this increment)
│   ├── button.tsx
│   ├── icon-button.tsx
│   ├── card.tsx
│   ├── stat-card.tsx
│   ├── list-row.tsx
│   ├── search-field.tsx
│   ├── segmented-control.tsx
│   ├── badge.tsx
│   ├── avatar.tsx
│   ├── app-header.tsx
│   ├── empty-state.tsx
│   └── list-pagination.tsx
├── nav/
│   ├── app-nav.tsx           # Unified role-aware tab bar (icons + active)
│   └── designer-nav.tsx      # Thin wrapper or deleted after unify
├── home/                     # Glanceable home sections
├── customers/
├── orders/                   # Stage tracker + financial tiles restyle
├── measurements/
├── social/
├── notifications/
└── sync/                     # Offline banner + sync status

lib/                          # Unchanged domain / API / sync
public/icons/
workers/sw.ts
```

**Structure Decision**: Restyle the existing single Next.js app. Do not add
`frontend/`, a design-system package, or a native shell. Unify
`DesignerNav` into `AppNav` so both roles share one tab-bar implementation.

## Complexity Tracking

> No constitution violations requiring justification.
