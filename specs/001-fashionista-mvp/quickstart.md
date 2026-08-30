# Quickstart Validation Guide: Fashionista MVP

**Feature**: `001-fashionista-mvp`  
**Date**: 2026-08-17 (UI validation added) · originally 2026-08-16  
**Contracts**: [http-api.md](./contracts/http-api.md), [offline-sync.md](./contracts/offline-sync.md), [ui.md](./contracts/ui.md)  
**Data model**: [data-model.md](./data-model.md)

This guide validates the feature end-to-end after implementation. It is not an implementation checklist.

## Prerequisites

- Node.js 22 LTS
- Docker (PostgreSQL) or a local Postgres 16+ instance
- S3-compatible bucket **or** local MinIO / mock upload adapter for photos
- OTP provider: `OTP_PROVIDER=mock` prints codes to server logs (default for local/e2e).
  For Resend email OTP: set `OTP_PROVIDER=resend`, `RESEND_API_KEY`, and
  `RESEND_FROM_EMAIL` (verified sender). Never commit real API keys; rotate any
  key that was exposed in chat or logs.
- Modern Chromium or Safari for PWA/offline checks

## Setup (expected commands)

```bash
# from repo root after app scaffold exists
cp .env.example .env.local   # set DATABASE_URL, SESSION_SECRET, VAPID keys, S3*
pnpm install                 # or npm/yarn per repo lockfile
pnpm db:migrate
pnpm db:seed                 # optional demo designer/customer phones
pnpm dev
```

Open `http://localhost:3000`. Installability (manifest + SW) should register in supporting browsers.

## Validation scenarios

### V1 — Auth & onboarding (P1)

1. Request OTP for `+233501111111` (mock). Email is optional under mock; required when using Resend.
2. Verify with logged code; choose **Designer**; complete business profile.
3. Land on empty customers/orders home with one primary CTA.
4. Repeat with a second phone as **Customer**.

**Pass**: Sessions persist refresh; invalid OTP shows recoverable error.

### V2 — CRM + single contact (P1)

1. Create customer manually (name + phone required).
2. Where Contact Picker exists, import one contact; confirm privacy copy appears; only one contact prefills.
3. Search by name/phone; open detail → totals zeros, Call, + New Order, Measurements, Fashionista check.

**Pass**: No bulk contacts uploaded (network tab shows only customer POST body).

### V3 — Order stages (P1)

1. Create order with due date, price, estimated costs.
2. Tap **Update Stage** through all seven stages; confirm no skipping.
3. Set due date in the past before `delivered`; list shows Overdue.
4. Filter Active / Completed / Overdue.
5. Optional photos: with `S3_*` configured, add an order photo — PUT succeeds and
   the detail view shows the image (not only a storage key). Without `S3_*`,
   mock mode still registers an asset row and shows a preview-unavailable note.

**Pass**: Matches [data-model.md](./data-model.md) stage order; overdue rule holds.

### V4 — Payments & profit (P1)

1. Record cash then mobile money payments with idempotency keys.
2. Confirm Amount Paid, Balance Due, Profit = Paid − estimated costs.
3. Overpay once → overpaid indicator; balance due not negative.
4. Open reports summary → revenue and outstanding.

**Pass**: Matches FR-015; replay same idempotency key does not double-count.

### V5 — Measurement sharing (P2)

1. Customer account phone matches CRM customer; **Check for Fashionista account** → link.
2. Designer requests share; customer approves.
3. Designer can read shared set; revoke → designer loses shared access; local CRM sets remain.

**Pass**: Unlinked/unapproved GET returns 403.

### V6 — Social smoke (P3)

1. Designer posts image + caption (optionally from completed order).
   With `S3_*` configured, the feed shows the uploaded image via a short-lived
   signed URL. Without `S3_*`, the post caption still appears (mock asset row).
2. Customer follows designer; sees post in following feed; likes and comments.

**Pass**: Counts update; author gets notification.

### V7 — Notifications (P2)

1. Trigger stage change, payment, measurement request.
2. Confirm in-app entries; with notification permission, push received (or logged in mock).

**Pass**: Disabling a category in settings stops push for that category.

### V8 — Offline queue (P2)

1. Online: open order detail (warm cache).
2. Airplane mode: still open that order; advance stage and record payment → pending badges.
3. Back online: queue flushes via `/api/v1/sync/mutations`; badges → synced within ~30s.

**Pass**: SC-005/SC-006 style behavior; no double stage advance.

### V9 — Export & settings

1. Export customers CSV and orders CSV; open in spreadsheet.
2. Change units cm↔in and business name; persist across reload.

**Pass**: Files download; settings stick.

### V10 — Mobile-first shell (UI increment)

Use Chrome DevTools (or Playwright) at **375×812** and **360×740**. Sign in as
a designer with at least one customer and one overdue order.

1. Tab bar shows five icon+label items; **Orders** is `aria-current="page"`
   on `/orders`; content is not hidden behind the bar (safe-area + padding).
2. Home shows glance StatCards (overdue, outstanding) and does **not** repeat
   the full tab set as extra buttons.
3. Customers and orders use list rows ≥56px; search stays usable with one
   thumb; empty states (wipe data or new account) have exactly one primary CTA.
4. Order detail: horizontal stage tracker, **Update Stage** sticky above the
   tab bar, 2×2 financial tiles visible without navigating away.
5. Customer detail: Call / New order / Measurements chips; totals visible.

**Pass**: Matches [contracts/ui.md](./contracts/ui.md) §§2 and 4. No horizontal
page scroll at 360px. Primary controls ≥44×44px.

### V11 — Companion + a11y (UI increment)

1. Widen to **1024×768**: customers/orders MAY split list | detail; tab bar
   remains; content column does not stretch edge-to-edge unreadably.
2. Keyboard: tab through sign-in and a list; `:focus-visible` ring is visible.
3. Enable **prefers-reduced-motion**: stage advance still works; no required
   animation.
4. Contrast: body and muted text remain readable on the ivory canvas.

**Pass**: AA contrast; reduced-motion does not block SC-002 (stage tap).

### V12 — Offline chrome still obvious (UI increment)

Repeat V8 after the restyle.

**Pass**: Offline banner is visible below the status bar; pending badges remain
on the mutated order; queue flush still hits `/api/v1/sync/mutations`.

## Suggested automated gates

- Unit: stage advance + money helpers
- Integration: measurement authz matrix
- Playwright: V1–V4 happy paths with mock OTP
- Playwright (UI increment): V10 at 375×812 (tab current, empty-state single
  CTA, order financials + stage button in viewport)

## Out of scope for this quickstart

- Production SMS vendor (Resend email OTP is the production path; SMS adapters later)
- Native app stores
- Configurable production stages
- Multi-currency FX
- Dark mode / theme picker
- Visual-regression screenshot baseline (optional later; not required to close
  this plan)
