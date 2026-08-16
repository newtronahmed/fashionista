<!--
Sync Impact Report
- Version change: (none) → 1.0.0
- Modified principles: N/A (initial ratification; placeholders replaced)
  - [PRINCIPLE_1_NAME] → I. Mobile-First PWA Delivery
  - [PRINCIPLE_2_NAME] → II. Privacy by Design (NON-NEGOTIABLE)
  - [PRINCIPLE_3_NAME] → III. Designer Workflow Speed
  - [PRINCIPLE_4_NAME] → IV. Offline-Tolerant Reliability
  - [PRINCIPLE_5_NAME] → V. Simplicity Over Premature Scale
- Added sections: Technology & Architecture Constraints; Quality & Delivery Standards
- Removed sections: None
- Follow-up TODOs: None
-->

# StitchDesk Constitution

## Core Principles

### I. Mobile-First PWA Delivery
StitchDesk MUST ship as a Next.js Progressive Web App optimized for
phone-first use on iOS and Android, with a responsive web companion for
larger screens. Touch targets, thumb-reach navigation, one-handed flows,
and installability (manifest, service worker, home-screen install) are
first-class requirements—not afterthoughts. Features MUST be designed
and verified on mobile viewports before desktop polish. Native shells
(React Native, Flutter, or store-wrapped wrappers) are out of scope
unless this constitution is amended.

Rationale: Primary users are designers and customers on phones in
markets with variable device quality; a single Next.js PWA keeps
delivery fast while meeting the PRD’s mobile-first mandate.

### II. Privacy by Design (NON-NEGOTIABLE)
Measurement data, contact import, and account linking MUST follow
explicit consent and data minimization. Contact import MUST read only
the contact the user selects; contacts MUST never be bulk-uploaded or
shared. Measurement sharing MUST require linked StitchDesk accounts and
explicit permission from the measurement owner. Auth defaults to phone
number + OTP (with +233 and international formats); optional email is
allowed. Secrets, OTPs, and PII MUST never appear in client logs,
analytics payloads, or error reports.

Rationale: Trust around body measurements and contact lists is
foundational; a privacy failure destroys product adoption.

### III. Designer Workflow Speed
Every CRM and order action MUST minimize taps and cognitive load for
solo designers and small teams. One-tap stage updates, clear overdue
signals, inline financial summaries (price, paid, balance, profit),
and empty states with a single primary CTA are mandatory for core
flows. Features that increase admin friction (extra confirmations,
multi-step forms without progressive disclosure, or dashboard clutter
on primary paths) MUST be rejected or redesigned.

Rationale: StitchDesk replaces notebooks, WhatsApp threads, and
spreadsheets; daily active use depends on faster updates than those
tools.

### IV. Offline-Tolerant Reliability
The app MUST degrade gracefully under intermittent connectivity.
Recent customers, orders, and measurements MUST remain viewable
offline where cached. Mutations that can safely queue (stage updates,
notes, payment records) MUST queue and sync when connectivity returns,
with clear pending/synced UI. Critical paths MUST not assume always-on
network or high bandwidth.

Rationale: Primary markets include Ghana and similar regions where
connectivity is uneven; reliability is a product feature.

### V. Simplicity Over Premature Scale
Ship the smallest slice that delivers the six pillars (CRM, orders,
measurements, payments, social, notifications). Prefer clear domain
models and straightforward Next.js server/client boundaries over
microservices, premature abstraction, or speculative social graph
scale. Configurable production stages, multi-currency beyond GH¢
foundations, and advanced reporting MAY wait until validated by usage.
Complexity MUST be justified against a concrete user story.

Rationale: YAGNI preserves velocity for MVP adoption loops (onboarding,
contact import, WhatsApp-adjacent launch feedback).

## Technology & Architecture Constraints

- **Stack**: Next.js (App Router), TypeScript, PWA tooling (web app
  manifest + service worker). Prefer server components and route
  handlers for secure data access; client components for interactive
  mobile UI.
- **Primary markets**: Ghana-first localization—GH¢ as default currency,
  phone formatting for +233 with international support, English copy
  first with structure ready for later locales.
- **Notifications**: In-app + web push; optional WhatsApp deep links
  where they reduce friction. Do not hard-depend on WhatsApp for core
  flows.
- **Media**: Order and social photo attachments MUST support compressed
  uploads suitable for mobile networks.
- **Exports**: CSV export for customers/orders is in scope; heavy BI
  tooling is not.
- **Accessibility**: Readable typography, sufficient contrast, and
  usable layouts on common phone sizes are required for shipping
  features.
- **Security**: Authorization checks on every mutation; measurement and
  payment data scoped to permitted parties only.

## Quality & Delivery Standards

- Specs and tasks derived from this constitution and `prd.md` MUST map
  to user-visible outcomes for Designer, Customer, or assistant roles.
- Critical paths (auth/OTP, customer create/import, order stage update,
  payment record, measurement request/share, social post/follow) MUST
  have automated coverage (unit and/or integration) before release.
- Manual QA MUST include offline/airplane-mode checks and small-phone
  viewport verification for touched flows.
- Performance budgets: customer and order list views MUST feel
  immediate on mid-range devices; stage updates MUST complete without
  blocking the primary UI thread for noticeable periods.
- PRs MUST state which constitution principles they uphold or amend;
  unexplained complexity is grounds for rejection.

## Governance

This constitution supersedes conflicting guidance in drafts, tickets,
or informal chat. `prd.md` defines product intent; when platform or
delivery choices conflict (e.g., native vs PWA), this constitution
wins until amended.

Amendments MUST:
1. Document the change and rationale in the Sync Impact Report comment.
2. Bump **Version** using semver (MAJOR: remove/redefine principles;
   MINOR: add/expand principles or sections; PATCH: clarifications).
3. Update **Last Amended** to the amendment date (ISO `YYYY-MM-DD`).
4. Include a migration note when existing specs or code violate the
   new rule.

Compliance: all specs, plans, tasks, and reviews MUST verify alignment
with Core Principles. Runtime implementation guidance lives in feature
specs and plans produced via Spec Kit (`/speckit-specify`,
`/speckit-plan`); those artifacts MUST NOT silently override this
document.

**Version**: 1.0.0 | **Ratified**: 2026-08-16 | **Last Amended**: 2026-08-16
