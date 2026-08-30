# Research: Fashionista MVP

**Feature**: `001-fashionista-mvp`  
**Date**: 2026-08-17 (UI increment) · originally 2026-08-16

All Technical Context unknowns resolved below. No open NEEDS CLARIFICATION.
Platform decisions (§1–11) are unchanged. UI decisions (§12–20) resolve the
2026-08-17 “modern sleek mobile-first UI” increment.

---

## 1. Application framework & delivery

**Decision**: Next.js App Router + TypeScript PWA (Serwist/Workbox service worker,
web app manifest, install prompts).

**Rationale**: Constitution mandates Next.js PWA; one codebase covers phone-first
UI and responsive companion; Route Handlers keep authz next to UI.

**Alternatives considered**:
- React Native / Flutter — rejected by constitution.
- Separate Vite SPA + API — extra deploy boundary without MVP benefit.
- Pages Router — App Router is current default for RSC + colocated APIs.

---

## 2. Database & ORM

**Decision**: PostgreSQL + Drizzle ORM + SQL migrations.

**Rationale**: Relational model fits CRM/orders/payments/permissions; Drizzle is
lightweight TypeScript-first; easy local Docker Postgres for quickstart.

**Alternatives considered**:
- Prisma — fine, heavier client; Drizzle preferred for simpler SQL mental model.
- MongoDB — weak fit for financial rollups and permission joins.
- Supabase-as-BaaS only — usable later; avoid locking product logic into vendor UI.

---

## 3. Authentication (phone OTP)

**Decision**: Custom OTP flow: E.164 normalize → deliver OTP via provider abstraction
→ hashed OTP + expiry in DB → httpOnly secure session cookie after verify.
**Phone remains the account identity.** Delivery adapters:
- `mock` — logs codes to the server terminal (local/dev/e2e only).
- `resend` — emails the code via Resend (`RESEND_API_KEY` + `RESEND_FROM_EMAIL`);
  email is required on OTP request when this provider is active.
Production MUST NOT use `mock` (env validation fails closed).

**Rationale**: Spec requires phone-first +233/international; session cookies fit
Next.js server components; Resend avoids SMS vendor cost/complexity for MVP while
keeping the provider interface open for SMS later.

**Alternatives considered**:
- SMS (Twilio / Africa's Talking) — deferred; interface supports a future adapter.
- Firebase Phone Auth — fast but harder offline/session control and data residency story.
- Email-only magic link / email as primary identity — fails phone-first market expectation.
- WhatsApp OTP as primary — optional later; not a hard dependency (constitution).

---

## 4. Offline & sync

**Decision**: Cache-first for recent list/detail reads via service worker +
IndexedDB (Dexie or idb). Mutation queue for stage advances, notes, and
payments with client-generated idempotency keys; server rejects duplicate keys.
Optimistic UI with pending/synced/failed badges.

**Rationale**: Spec SC-005/SC-006 and constitution IV require offline view + queue.

**Alternatives considered**:
- Full CRDT/multi-replica sync — overkill for MVP designer-owned data.
- Background Sync API only — poor iOS support; explicit resume-on-reconnect required.
- Read-only offline without queue — fails payment/stage daily use.

---

## 5. Contact import privacy

**Decision**: Use Contact Picker API (`navigator.contacts.select`) requesting
only name/tel for a **single** contact; never upload address book. Privacy copy
exact from spec. Fallback: manual entry only when API unavailable.

**Rationale**: FR-005 / constitution II data minimization.

**Alternatives considered**:
- Bulk CSV contact sync — rejected (privacy).
- Native bridge for contacts — no native app in scope.

---

## 6. Media storage

**Decision**: S3-compatible object storage; client uploads via short-lived signed
URLs; store object keys on Order/Post; compress/resize on client before upload
when feasible.

**Rationale**: Keeps Postgres lean; works with flaky networks via retry.

**Alternatives considered**:
- DB bytea — poor at scale.
- Only external URLs — unreliable for designers.

---

## 7. Notifications

**Decision**: Persist `Notification` rows for in-app bell; Web Push (VAPID) for
push when permission granted. Optional `whatsapp://` or `https://wa.me/` links
on customer call-to-chat actions—never required for core flows.

**Rationale**: FR-019/FR-020; constitution notifications guidance.

**Alternatives considered**:
- SMS for every event — costly/noisy.
- WhatsApp Business API as bus — dependency risk for MVP.

---

## 8. Money & locale

**Decision**: Store amounts as integer minor units (pesewas for GHS); default
currency `GHS`; display via `Intl.NumberFormat`. Phone display via
libphonenumber-js. Profit = sum(payments) − estimatedCosts; balanceDue =
max(totalPrice − amountPaid, 0) with overpaid flag when amountPaid > totalPrice.

**Rationale**: Avoid float errors; matches FR-015 and Ghana-first launch.

**Alternatives considered**:
- Decimal strings only — OK but integers simpler for sums.
- Multi-currency FX conversion — deferred; schema keeps `currencyCode` only.

---

## 9. Measurement sharing authz

**Decision**: Three layers: (1) designer-owned local `MeasurementSet` on CRM
Customer; (2) `CustomerAccountLink` by phone match; (3) `MeasurementShare`
request/approve. Shared sets readable by designer only when link active AND
share status `approved`. Revocation sets status `revoked` and hides shared
payloads from designer queries.

**Rationale**: FR-007–009; privacy non-negotiable.

**Alternatives considered**:
- Always-visible when linked — too weak.
- End-to-end encryption — deferred; access control + TLS sufficient for MVP.

---

## 10. Testing strategy

**Decision**: Domain pure functions unit-tested (stages, money); integration
tests for authz on measurement/payment routes; Playwright e2e for OTP (mock
provider), customer create, stage tap, payment, offline queue smoke.

**Rationale**: Constitution quality gates on critical paths.

**Alternatives considered**:
- E2E-only — too slow/flaky for domain rules.
- No offline tests — would fail constitution QA expectation.

---

## 11. Hosting (guidance only)

**Decision**: Deploy Next.js on a Node-capable host (e.g. Vercel/Fly/Railway) with
managed Postgres and S3-compatible bucket. Exact vendor chosen at implement time.

**Rationale**: Unblocks quickstart without locking constitution.

**Alternatives considered**: Documented as operational choice, not product scope.

---

## 12. Visual language (Stitch Ledger, not generic SaaS)

**Decision**: **Stitch Ledger** — workshop editorial: cool linen canvas
(`#EEF0EA`), wine brand (`#8F2D56`, PWA theme color), brass accent
(`#9A7B3C`) for money/overdue only, restrained radius, dashed stitch rules,
and a threaded stage tracker (diamond notches). Light-only. Landing is
brand-first (Fraunces wordmark + stitch rule); no warm-cream / terracotta
cluster.

**Rationale**: Fashion designers need a tailored look without the
cream-serif AI template. Cool linen + stitch motif is memorable with the
logo removed while staying light and performance-safe (no photo heroes).
Dark mode and theme engines add complexity without a user story
(constitution V).

**Alternatives considered**:
- Warm ivory + gold atelier — shipped earlier; read as generic cream SaaS.
- Generic indigo/slate SaaS kit — forgettable; fights the fashion brand.
- Full dark mode now — extra tokens, contrast QA, and no PRD requirement.
- Photograph-heavy luxury UI — heavy on mid-range phones and flaky networks.

---

## 13. Typography

**Decision**: `next/font` with **Plus Jakarta Sans** (UI, forms, tabs) and
**Fraunces** (display headlines, brand wordmark). Subset `latin`; define
fallback metrics to avoid CLS. Keep system-ui stack as offline fallback.

**Rationale**: Two families is enough for “sleek” without a third webfont.
Jakarta reads well at 14–16px on small phones; Fraunces gives fashion
editorial character on landing/home only. `next/font` self-hosts (privacy +
offline after first cache).

**Alternatives considered**:
- Keep Arial — fails “modern/sleek”; current `globals.css` default.
- Playfair + Inter — Playfair is overused; Inter is generic.
- Variable Google runtime link — extra request, privacy, FOUT.

---

## 14. Component strategy

**Decision**: In-house primitive kit in `components/ui/` using CSS custom
properties + Tailwind utilities. Icons via **lucide-react** (tree-shaken).
Replace inline `style={{}}` on shared chrome (nav, buttons, cards) with
token classes. No shadcn, Radix, MUI, or Chakra.

**Rationale**: Constitution V and the existing Button/EmptyState already set
the pattern. A third-party kit would restyle every screen twice and pull
unused a11y primitives. Lucide is small and consistent for a 5-tab bar.

**Alternatives considered**:
- shadcn/ui + Radix — excellent a11y, heavier than needed; visual default
  fights atelier direction.
- Keep inline styles — current state; blocks a coherent system.
- Icon font — worse than SVG tree-shaking.

---

## 15. Information architecture & navigation

**Decision**: Keep five thumb-reach destinations. Unify `DesignerNav` into
`AppNav` with icon + 11px label + active wine state.

| Role | Tabs |
|------|------|
| Designer | Home · Customers · Orders · Feed · More |
| Customer | Home · Measures · Feed · Alerts · Settings |

Home becomes a **glanceable dashboard** (not a second settings page):
designers see overdue count, outstanding balance, recent customers, and one
primary CTA; customers see pending measurement requests and a feed shortcut.
No floating action button (conflicts with the tab bar thumb zone).

**Rationale**: FR-028 and constitution I/III. Five items is the iOS-tab
maximum that still fits 360px. Active state is the biggest current UX gap
(text-only links, no current-route highlight).

**Alternatives considered**:
- Hamburger + top nav — extra tap; poor one-handed use.
- FAB for “Add” — overlaps tab bar; two competing primaries.
- Separate desktop sidebar app — premature (constitution V).

---

## 16. Key interaction patterns

**Decision**:
- **Stage tracker**: horizontal 7-step scroller with the current step
  centered; primary **Update Stage** button sticky above the tab bar
  (thumb zone). Vertical ●/○ list is retired.
- **Money**: 2×2 `StatCard` grid (Total, Paid, Balance, Profit) on order
  and customer detail — always above the fold on a 390px-tall-content
  start. Overpaid uses a warning badge, not a hidden note.
- **Lists**: `ListRow` (title, subtitle, trailing money/badge) instead of
  sparse cards on customers/orders for higher density without shrinking
  targets below 56px row height.
- **Search**: sticky `SearchField` under `AppHeader` on customers/orders.
- **Filters**: `SegmentedControl` for Active / Completed / Overdue and
  Following / Suggested.
- **Customer actions**: icon chip rail (Call, WhatsApp, New order,
  Measures) — WhatsApp remains optional (FR-020).

**Rationale**: SC-002 (stage in &lt;30s), SC-008 (money without extra
navigation), constitution III (minimize taps).

**Alternatives considered**:
- Bottom sheet for stage advance — extra tap vs one-tap mandate.
- Keep vertical stage list — too much scroll before money.
- Dense 8px table — fails touch and mid-range readability.

---

## 17. Responsive companion (not a second product)

**Decision**: 
- **&lt; 640px**: single column, `max-width: 100%`, tab bar visible.
- **≥ 640px**: content column `min(100%, 40rem)` centered; tab bar still
  bottom (designers on tablets still one-handed).
- **≥ 1024px**: optional two-pane on customers/orders (list | detail) when
  both a list and a selected id exist; tab bar may pin left as a compact
  icon rail. Landing page can use a wider editorial lockup.

**Rationale**: Constitution I requires mobile first, then companion polish.
A full desktop admin is out of scope.

**Alternatives considered**:
- Desktop-only sidebar from day one — unverified on phones.
- Separate `app/(desktop)` tree — duplicated routes.

---

## 18. Motion, feedback, and offline chrome

**Decision**: 150–200ms ease-out on press/active; landing/auth `fade-rise`
entrance; stage notch fill on advance; toast or inline “Pending” / “Synced”
chips. `prefers-reduced-motion: reduce` disables non-essential motion
(including grain and entrance). Offline: slim top banner (existing
`OfflineNotice`) restyled, always below the status bar / safe area.

**Rationale**: Constitution IV; mid-range phones should not jank. Reduced
motion is an accessibility shipping requirement.

**Alternatives considered**:
- Full-page view transitions — extra work, iOS PWA quirks.
- No offline chrome restyle — current notice is easy to miss.

---

## 19. Accessibility & touch

**Decision**: WCAG 2.2 AA contrast on text/brand-on-ivory; 44×44px minimum
targets (48px preferred for primary); visible `:focus-visible` ring using
brand; `aria-current="page"` on tabs; `aria-current="step"` on stage;
form labels stay visible (no placeholder-only fields). English copy only.

**Rationale**: Constitution accessibility clause + FR-028. Current focus
ring is good; contrast of muted brown on ivory must be rechecked after
token refresh.

**Alternatives considered**:
- Icon-only tabs — fails first-run discoverability for this audience.
- 32px compact targets — fails thumb use.

---

## 20. Implementation boundary

**Decision**: Presentation-only. No schema, API, or sync-protocol changes.
Reuse existing pages and data loaders; swap chrome and primitives. Safe to
ship incrementally screen-by-screen (auth → home → orders → CRM → rest).

**Rationale**: YAGNI; backend already matches [contracts/http-api.md](./contracts/http-api.md).

**Alternatives considered**:
- Rewrite in a new `app/(v2)` tree — double maintenance.
- Introduce a design-system package — premature.
