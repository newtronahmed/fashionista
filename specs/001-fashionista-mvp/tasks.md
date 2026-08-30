---

description: "Task list for the Fashionista mobile-first UI shell increment"
---

# Tasks: Fashionista MVP — Mobile-First UI Shell

**Input**: Design documents from `/specs/001-fashionista-mvp/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not requested in the feature specification — no per-story TDD tasks. Viewport/empty-state Playwright checks are in Polish (plan.md + quickstart V10–V12).

**Organization**: Tasks are grouped by user story so each restyle increment is independently testable. This list is the **2026-08-17 UI shell increment** (presentation-only). Prior MVP backend/API tasks are complete and are not repeated.

**Increment rule**: Do not add API routes, schema, or sync-protocol changes. Reuse existing loaders and route handlers.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Single Next.js app at repository root: `app/`, `components/`, `lib/`, `tests/` (per plan.md)
- UI contracts: `specs/001-fashionista-mvp/contracts/ui.md`
- Tokens / screens: `specs/001-fashionista-mvp/data-model.md` (UI Design Model)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add UI-increment dependencies and keep PWA chrome aligned with tokens

- [x] T001 Add `lucide-react` to package.json and install it
- [x] T002 [P] Align `theme_color` `#8F2D56` and `background_color` `#FFF8F0` in app/manifest.ts
- [x] T003 [P] Add a `components/home` directory for glance sections by creating components/home/.gitkeep

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Design tokens, type ramp, primitive kit, and unified tab shell that every story restyle uses

**⚠️ CRITICAL**: No user story restyle can begin until this phase is complete

- [x] T004 Replace tokens, TypeRamp utilities, `.shell` padding-bottom (`--tabbar-height` + safe-area), focus ring, and `prefers-reduced-motion` rules in app/globals.css per data-model.md DesignToken / TypeRamp
- [x] T005 [P] Load Plus Jakarta Sans (UI) and Fraunces (display) with `next/font` subsets and fallback metrics in app/layout.tsx
- [x] T006 Restyle Button to token classes and add `ghost` variant in components/ui/button.tsx per contracts/ui.md §3
- [x] T007 [P] Create IconButton (44×44, accessible name) in components/ui/icon-button.tsx
- [x] T008 [P] Create Card primitive in components/ui/card.tsx
- [x] T009 [P] Create StatCard (`label`, `value`, `tone`) in components/ui/stat-card.tsx
- [x] T010 [P] Create ListRow (min 56px, href, title, subtitle, leading, trailing) in components/ui/list-row.tsx
- [x] T011 [P] Create labelled SearchField in components/ui/search-field.tsx
- [x] T012 [P] Create SegmentedControl in components/ui/segmented-control.tsx
- [x] T013 [P] Create Badge (`overdue` | `pending` | `synced` | `overpaid` | `stage`) in components/ui/badge.tsx
- [x] T014 [P] Create Avatar (photo or initials, 32/40/56) in components/ui/avatar.tsx
- [x] T015 [P] Create AppHeader (title, optional backHref, one trailing action) in components/ui/app-header.tsx
- [x] T016 Restyle EmptyState to tokens with exactly one primary CTA in components/ui/empty-state.tsx
- [x] T017 [P] Restyle ListPagination to token buttons in components/ui/list-pagination.tsx
- [x] T018 Implement five-item icon+label TabBar with `aria-current="page"` and unread badge slot in components/nav/app-nav.tsx per contracts/ui.md §2
- [x] T019 Delegate DesignerNav to AppNav in components/nav/designer-nav.tsx
- [x] T020 Add shell bottom clearance and mount OfflineNotice above TabBar in app/(designer)/layout.tsx
- [x] T021 [P] Add shell bottom clearance and mount OfflineNotice above TabBar in app/(customer)/layout.tsx
- [x] T022 [P] Add shell bottom clearance and mount OfflineNotice above TabBar in app/(social)/layout.tsx
- [x] T023 [P] Add shell bottom clearance and mount OfflineNotice above TabBar in app/settings/layout.tsx
- [x] T024 Restyle OfflineNotice as a slim safe-area top banner in components/sync/offline-notice.tsx

**Checkpoint**: Tokens, fonts, primitives, and tab/offline chrome are ready — story restyles can proceed

---

## Phase 3: User Story 1 - Sign Up and Set Up Profile (Priority: P1) 🎯 MVP

**Goal**: Editorial landing + phone OTP/onboarding screens and glanceable role homes so a new user finishes setup and lands on a clear empty or populated home

**Independent Test**: On a 375×812 viewport, complete (or mock) sign-in → role → profile and land on designer or customer `/home` with one primary empty-state CTA, five-tab bar (no duplicate shortcut buttons), and Fraunces display only on the first heading (quickstart V1 + V10 steps 1–2)

### Implementation for User Story 1

- [x] T025 [P] [US1] Restyle the public landing (Fraunces display, single Get started CTA) in app/page.tsx
- [x] T026 [P] [US1] Restyle phone sign-in (`inputMode="tel"`, Card form, alert errors) in app/(auth)/sign-in/page.tsx
- [x] T027 [P] [US1] Restyle OTP verify (`inputMode="numeric"`, `autoComplete="one-time-code"`) in app/(auth)/verify/page.tsx
- [x] T028 [P] [US1] Restyle role selection as two large touch cards in app/(auth)/role/page.tsx
- [x] T029 [US1] Restyle profile onboarding (visible labels, designer businessName required) in app/(auth)/onboarding/page.tsx
- [x] T030 [US1] Create designer glance StatCards (overdue count, outstanding balance) using existing order queries in components/home/designer-glance.tsx
- [x] T031 [P] [US1] Create customer glance (pending shares, unread shortcut) in components/home/customer-glance.tsx
- [x] T032 [US1] Rebuild `/home` with AppHeader, glance sections, recent customers ListRows, and a single empty CTA — remove the extra tab-shortcut button row — in app/(customer)/home/page.tsx

**Checkpoint**: Auth + home match contracts/ui.md §4 Auth and Designer home; independently demoable

---

## Phase 4: User Story 2 - Manage Customers (CRM) (Priority: P1)

**Goal**: Thumb-friendly customer list, forms, and detail with Call / New order / Measurements chips and visible totals

**Independent Test**: Add or open a customer on a phone viewport: search is labelled, rows ≥56px, empty list has one CTA, detail shows three StatCards and the chip rail; contact-import privacy sentence is unchanged (quickstart V2 + V10 step 3/5)

### Implementation for User Story 2

- [x] T033 [P] [US2] Switch CustomerCard to ListRow (name, formatted phone, tags trailing) in components/customers/customer-card.tsx
- [x] T034 [US2] Restyle customers list with AppHeader, sticky SearchField, TagFilter, ListRows, and single empty CTA in app/(designer)/customers/page.tsx
- [x] T035 [P] [US2] Restyle customer create/edit fields to token inputs in components/customers/customer-form.tsx
- [x] T036 [P] [US2] Keep exact FR-005 privacy copy and restyle the import control in components/customers/contact-import-button.tsx
- [x] T037 [P] [US2] Restyle tag chips in components/customers/tag-filter.tsx
- [x] T038 [US2] Restyle new-customer page with AppHeader in app/(designer)/customers/new/page.tsx
- [x] T039 [P] [US2] Restyle edit-customer page with AppHeader in app/(designer)/customers/[id]/edit/page.tsx
- [x] T040 [US2] Restyle customer detail: identity header, icon chip rail (Call, WhatsApp, New order, Measurements, Edit), three StatCards, recent-order ListRows in app/(designer)/customers/[id]/page.tsx
- [x] T041 [P] [US2] Restyle delete confirmation to a token dialog in components/customers/delete-customer-dialog.tsx
- [x] T042 [P] [US2] Restyle Fashionista Social / account-link panel in components/customers/fashionista-social-panel.tsx
- [x] T043 [P] [US2] Restyle account-check button to secondary/ghost tokens in components/customers/account-check-button.tsx

**Checkpoint**: CRM list/detail match contracts/ui.md §4 Customer detail; US1 home still works

---

## Phase 5: User Story 3 - Create Orders and Advance Production Stages (Priority: P1)

**Goal**: Dense order lists and a one-tap horizontal stage tracker with a sticky Update Stage control in the thumb zone

**Independent Test**: Open an active order at 375×812: seven-step horizontal tracker, current step `aria-current="step"`, Update Stage sticky above the tab bar and labelled with the next stage, overdue visible on list and detail; one tap still advances exactly one stage (quickstart V3 + V10 step 4)

### Implementation for User Story 3

- [x] T044 [US3] Restyle OverdueBadge to Badge `overdue` tone in components/orders/overdue-badge.tsx
- [x] T045 [P] [US3] Restyle PendingBadge to Badge `pending` tone in components/orders/pending-badge.tsx
- [x] T046 [US3] Restyle orders list with AppHeader, SegmentedControl (active/completed/overdue), SearchField, ListRows (balance trailing, overdue badge), single empty CTA in app/(designer)/orders/page.tsx
- [x] T047 [P] [US3] Restyle order form fields to token inputs in components/orders/order-form.tsx
- [x] T048 [US3] Restyle new-order page with AppHeader in app/(designer)/orders/new/page.tsx
- [x] T049 [US3] Rebuild StageTracker as a horizontal scroller with current step centered, `aria-current="step"`, and one-tap advance (no confirm) in components/orders/stage-tracker.tsx
- [x] T050 [P] [US3] Restyle order photo grid/retry chrome in components/orders/order-photos.tsx
- [x] T051 [US3] Restyle order detail: AppHeader, badges, StageTracker, sticky Update Stage above the tab bar in app/(designer)/orders/[id]/page.tsx

**Checkpoint**: Stage advance remains one tap and optimistic; list filters still work

---

## Phase 6: User Story 4 - Record Payments and See Profit (Priority: P1)

**Goal**: Always-visible 2×2 financial tiles and a thumb-friendly record-payment form so balance and profit need no extra navigation

**Independent Test**: On order detail, Total / Paid / Balance / Profit StatCards are visible without navigating away; overpaid uses a warning badge; recording cash or mobile money updates tiles; reports page shows revenue and outstanding as StatCards (quickstart V4 + SC-008)

### Implementation for User Story 4

- [x] T052 [US4] Rebuild FinancialSummary as a 2×2 StatCard grid (Total, Paid, Balance, Profit) with overpaid Badge in components/orders/financial-summary.tsx
- [x] T053 [P] [US4] Restyle RecordPaymentForm (visible labels, full-width submit) in components/orders/record-payment-form.tsx
- [x] T054 [US4] Render payment history as ListRows and keep FinancialSummary above the fold in app/(designer)/orders/[id]/page.tsx
- [x] T055 [P] [US4] Restyle reports totals as StatCards in app/(designer)/reports/page.tsx

**Checkpoint**: Money is visible on order detail without extra taps; US3 stage chrome still present

---

## Phase 7: User Story 5 - Share Measurements Securely (Priority: P2)

**Goal**: Clear request/approve/deny chrome and readable measurement forms; denied/unlinked states explain what is missing

**Independent Test**: Designer local sets and customer inbox remain usable on a phone; approve/decline are large targets; unlinked/unapproved copy is visible (quickstart V5)

### Implementation for User Story 5

- [x] T056 [P] [US5] Restyle measurement form (visible labels, unit toggle) in components/measurements/measurement-form.tsx
- [x] T057 [US5] Restyle designer measurement sets + request-share actions with AppHeader in app/(designer)/customers/[id]/measurements/page.tsx
- [x] T058 [P] [US5] Restyle customer measurement inbox (pending cards, approve/decline) in app/(customer)/measurements/page.tsx

**Checkpoint**: Authz unchanged; only presentation updated

---

## Phase 8: User Story 6 - Social Showcase and Discovery (Priority: P3)

**Goal**: Sleek following/suggested feed, post composer, and profiles with follow/like/comment targets ≥44px

**Independent Test**: Designer publishes image+caption; feed SegmentedControl switches Following/Suggested; empty following is not a dead end (quickstart V6)

### Implementation for User Story 6

- [x] T059 [P] [US6] Restyle PostCard (image, caption, 44px actions) in components/social/post-card.tsx
- [x] T060 [P] [US6] Restyle create-post form in components/social/create-post-form.tsx
- [x] T061 [P] [US6] Restyle FollowButton to token variants in components/social/follow-button.tsx
- [x] T062 [P] [US6] Restyle share-from-order control in components/orders/share-to-social-button.tsx
- [x] T063 [US6] Restyle feed with AppHeader, SegmentedControl, PostCards, and a non-dead-end empty state in app/(social)/feed/page.tsx
- [x] T064 [P] [US6] Restyle new-post page with AppHeader in app/(social)/posts/new/page.tsx
- [x] T065 [P] [US6] Restyle public profile (Avatar, counts, Follow, posts) in app/(social)/u/[id]/page.tsx

**Checkpoint**: Social screens match contracts/ui.md §4 Feed; operational P1 screens unchanged

---

## Phase 9: User Story 7 - Stay Informed via Notifications (Priority: P2)

**Goal**: Readable inbox and preferences; Alerts tab can show an unread count; push opt-in is a clear card

**Independent Test**: Inbox rows open the related entity; disabling a category still works; bell/unread badge is visible on customer Alerts tab (quickstart V7)

### Implementation for User Story 7

- [x] T066 [P] [US7] Restyle NotificationBell and pass unread count into AppNav badge slot from components/notifications/notification-bell.tsx
- [x] T067 [P] [US7] Restyle push opt-in card in components/notifications/push-opt-in.tsx
- [x] T068 [US7] Restyle notification inbox as ListRows in app/settings/notifications/inbox/page.tsx
- [x] T069 [P] [US7] Restyle notification preference toggles in app/settings/notifications/page.tsx

**Checkpoint**: In-app notifications remain the source of truth; presentation only

---

## Phase 10: User Story 8 - Work Offline and Export Basics (Priority: P2)

**Goal**: Obvious pending/synced/offline chrome and a grouped settings hub with export and business profile

**Independent Test**: Airplane mode still shows cached order; queued stage/payment shows pending Badge; settings hub ListRows reach business, notifications, inbox, export (quickstart V8, V9, V12)

### Implementation for User Story 8

- [x] T070 [US8] Restyle SyncStatus (pending/synced/failed chips) in components/sync/sync-status.tsx
- [x] T071 [P] [US8] Restyle offline fallback page in app/offline/page.tsx
- [x] T072 [US8] Restyle settings hub as grouped ListRows plus SyncStatus and header bell in app/settings/page.tsx
- [x] T073 [P] [US8] Restyle business/profile settings form in app/settings/business/page.tsx
- [x] T074 [P] [US8] Restyle CSV export actions as full-width token buttons in app/settings/export/page.tsx

**Checkpoint**: Offline banner + badges remain first-class (constitution IV)

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Companion layout, leftover inline styles, and quickstart UI validation

- [x] T075 Add optional `lg` list|detail split for customers/orders only in app/(designer)/customers/page.tsx and app/(designer)/orders/page.tsx per contracts/ui.md §5
- [x] T076 [P] Remove leftover inline `style={{}}` from shared chrome in components/nav/app-nav.tsx and components/ui/button.tsx
- [x] T077 [P] Add Playwright viewport smoke (375×812): tab `aria-current`, single empty CTA, order financials + Update Stage in viewport in tests/e2e/designer-core.spec.ts (quickstart V10)
- [x] T078 [P] Add a `prefers-reduced-motion` smoke that stage advance still works in tests/e2e/designer-core.spec.ts (quickstart V11)
- [x] T079 Point README UI notes at specs/001-fashionista-mvp/quickstart.md V10–V12 in README.md
- [x] T080 Run quickstart V10–V12 validation (360px no horizontal scroll, AA contrast, offline banner) per specs/001-fashionista-mvp/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — **BLOCKS** all user story restyles
- **User Stories (Phase 3–10)**: All depend on Foundational; then P1 stories first
  - US1 (home/auth) is the visual MVP
  - US3 and US4 share `app/(designer)/orders/[id]/page.tsx` — finish US3 tracker before US4 money wiring on that page
  - US2, US5–US8 can proceed in parallel after Foundational if staffed (watch shared primitives only)
- **Polish (Phase 11)**: After the stories you intend to ship

### User Story Dependencies

- **User Story 1 (P1)**: After Foundational — no other story required
- **User Story 2 (P1)**: After Foundational — independently testable
- **User Story 3 (P1)**: After Foundational — independently testable
- **User Story 4 (P1)**: After Foundational; integrate on order detail after T051 (US3)
- **User Story 5 (P2)**: After Foundational — independently testable
- **User Story 6 (P3)**: After Foundational — independently testable
- **User Story 7 (P2)**: After Foundational; unread badge uses T018 slot
- **User Story 8 (P2)**: After Foundational; settings hub independently testable

### Within Each User Story

- Primitives already exist (Phase 2) — restyle pages to consume them
- Shared components before the pages that import them
- Story complete before raising priority to the next P1 slice if working solo

### Parallel Opportunities

- Phase 1: T002 and T003 after T001 starts (T001 install can overlap T002/T003)
- Phase 2: T005 and T007–T015, T017 in parallel after T004; T021–T023 after T018
- US1: T025–T028 and T031 in parallel; T032 after T030/T031
- US2: T033, T035–T037, T041–T043 in parallel; list/detail pages after those components
- US3: T044/T045/T047/T050 in parallel; T051 after T049
- US6: T059–T062, T064–T065 in parallel; T063 after T059
- Polish: T076–T078 in parallel

---

## Parallel Example: User Story 1

```bash
# After Phase 2, launch independent auth screens together:
Task: "Restyle the public landing in app/page.tsx"
Task: "Restyle phone sign-in in app/(auth)/sign-in/page.tsx"
Task: "Restyle OTP verify in app/(auth)/verify/page.tsx"
Task: "Restyle role selection in app/(auth)/role/page.tsx"

# Then glance + home (home depends on glance components):
Task: "Create designer glance in components/home/designer-glance.tsx"
Task: "Create customer glance in components/home/customer-glance.tsx"
Task: "Rebuild /home in app/(customer)/home/page.tsx"
```

---

## Parallel Example: User Story 2

```bash
Task: "Switch CustomerCard to ListRow in components/customers/customer-card.tsx"
Task: "Restyle customer form in components/customers/customer-form.tsx"
Task: "Restyle contact import in components/customers/contact-import-button.tsx"
Task: "Restyle tag chips in components/customers/tag-filter.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (landing, auth, glanceable homes, tab bar)
4. **STOP and VALIDATE**: 375×812 walkthrough of sign-in → empty designer home
5. Demo the atelier shell before CRM/order restyles

### Incremental Delivery

1. Setup + Foundational → shared chrome ready
2. US1 → first visual MVP (auth + home)
3. US3 + US4 → daily designer habit (stages + money) — highest workflow-speed value
4. US2 → CRM list/detail
5. US8 → offline/settings polish (constitution IV)
6. US5 + US7 → measurements + notifications
7. US6 → social (P3)
8. Polish → companion split + Playwright V10/V11

### Parallel Team Strategy

1. Team completes Setup + Foundational together
2. Then:
   - Developer A: US1 then US8
   - Developer B: US3 then US4 (same order-detail file — sequential)
   - Developer C: US2 then US5
   - Developer D: US6 + US7
3. Integrate via shared primitives only; avoid simultaneous edits to `app/(designer)/orders/[id]/page.tsx`

---

## Notes

- [P] tasks = different files, no dependencies on incomplete work
- [Story] label maps task to spec.md user stories (US1–US8)
- Presentation-only: no new `/api` routes or Drizzle tables
- Contact-import privacy sentence must remain exact (FR-005)
- No FAB, no dark mode, no shadcn/Radix (plan.md + constitution V)
- Commit after each task or logical group
- Stop at any checkpoint to validate the story on a 360–430px viewport
