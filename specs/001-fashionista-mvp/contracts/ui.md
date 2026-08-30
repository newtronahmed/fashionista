# Fashionista UI Contract (Mobile-First Shell)

**Feature**: `001-fashionista-mvp`  
**Date**: 2026-08-17  
**Kind**: Presentation contract (no HTTP changes)  
**Related**: [data-model.md](../data-model.md) UI Design Model, [http-api.md](./http-api.md), [offline-sync.md](./offline-sync.md)

This document is the interface the UI must honor. Implementers restyle existing
App Router pages; they do not add endpoints.

---

## 1. Shell

```text
┌─────────────────────────────┐
│ OfflineBanner (if offline)  │  ← safe-area top
│ AppHeader                   │
│                             │
│ Scrollable screen body      │
│                             │
│ [Sticky primary, optional]  │  ← above tab bar
│ TabBar (authenticated)      │  ← safe-area bottom
└─────────────────────────────┘
```

- Body padding-bottom MUST clear `var(--tabbar-height)` so content is never
  hidden behind tabs.
- Unauthenticated routes (`/`, `/sign-in`, `/verify`, `/role`, `/onboarding`)
  MUST NOT render `TabBar`.
- `theme-color` and manifest `theme_color` stay `#161210` (Atelier Noir canvas).
- `background_color` MUST match `--canvas` (`#161210` chocolate).
- Landing (`/`) MUST be brand-first: Fraunces **Fashionista** wordmark,
  stitch rule, one headline, one supporting line, one CTA. No cards/stats.
- Visual motif: dashed `.stitch-rule` + threaded stage notches (Stitch Ledger).

---

## 2. Tab bar

Unified social shell for **both** designer and customer roles:

| Label | href | Lucide icon |
|-------|------|-------------|
| Home | `/feed` | `house` |
| Explore | `/explore` | `search` |
| Create | `/posts/new` | `plus` (center squircle, terracotta) |
| Activity | `/activity` | `heart` |
| Profile | `/me` | user avatar initials |

Atelier tools (Studio `/home`, Customers, Orders, Measurements, Settings) live
outside the tab bar — reachable from the Profile menu sheet.

**Behavior**:
- Exactly five items; equal width except center create; icon 24px + label (create has no label).
- Hit target ≥ 44×44px per item.
- Active: terracotta color + `aria-current="page"`; Profile tab highlights avatar ring.
- Activity tab MAY show unread notification badge (numeric, 9+) for **both** roles.
- Tab bar MUST NOT render on `/posts/new` (composer is full-screen).
- Center **+** is a tab item, not a floating action button.
- MUST be a `<nav aria-label="Primary">`.

---

## 3. Primitive APIs

TypeScript shapes. Implementations live under `components/ui/`.

### Button

```ts
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = {
  variant?: ButtonVariant; // default "primary"
  asChild?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
};
```

- Min height `var(--touch)`; radius `var(--radius-md)`; weight 700.
- Primary = brand fill, white label.
- One primary Button per view (except destructive confirmations).

### EmptyState

```ts
type EmptyStateProps = {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
};
```

- Exactly one CTA (FR-027). No secondary competing button.

### StatCard

```ts
type StatTone = "default" | "danger" | "warning" | "success";

type StatCardProps = {
  label: string;
  value: string;
  tone?: StatTone;
};
```

- Used for customer totals and order financials (SC-008).

### ListRow

```ts
type ListRowProps = {
  href: string;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode; // money, Badge
  leading?: React.ReactNode;  // Avatar
};
```

- Min height 56px; entire row is the hit target.

### SegmentedControl

```ts
type SegmentedControlProps = {
  value: string;
  options: { value: string; label: string; href: string }[];
};
```

- Used for order views (`active` / `completed` / `overdue`) and feed mode.

### Badge

```ts
type BadgeTone = "overdue" | "pending" | "synced" | "overpaid" | "stage";
type BadgeProps = { tone: BadgeTone; children: React.ReactNode };
```

### AppHeader

```ts
type AppHeaderProps = {
  title: string;
  backHref?: string;
  trailing?: React.ReactNode; // one action max on mobile
};
```

### TabBar / AppNav

```ts
type AppNavProps = { role: "designer" | "customer" };
```

`DesignerNav` MUST delegate to `AppNav` or be removed after the unify.

---

## 4. Screen contracts

### Auth (sign-in → verify → role → onboarding)

- Single-column card; phone `inputMode="tel"`; OTP `inputMode="numeric"`
  and `autoComplete="one-time-code"`.
- Errors in `role="alert"`; phone value preserved on failed OTP (spec US1.4).
- Display type (Fraunces) allowed on the first heading only.

### Designer home

MUST show, when data exists:
1. Greeting + business name (`display` or `title`)
2. Glance row: overdue count, outstanding balance (StatCards)
3. Recent customers (≤5 ListRows)
4. One primary CTA: Add customer (empty) or implied via header when populated

MUST NOT duplicate the full tab set as extra buttons (current home shortcut
row is retired).

### Customer / order lists

- `AppHeader` + sticky `SearchField` + `SegmentedControl` (orders only).
- Rows are `ListRow`; overdue Badge visible without opening detail (FR-012).
- Empty: `EmptyState` with the single CTA from the screen inventory.

### Order detail (critical path)

MUST keep on first paint (no extra navigation — SC-008, FR-011, FR-015):
1. Customer name + style title + Overdue/Pending badges
2. Horizontal stage tracker (`aria-current="step"` on current)
3. Sticky **Update Stage** (label includes next stage name)
4. 2×2 financial StatCards (Total, Paid, Balance, Profit)
5. Record payment, history, photos, optional share-to-social

Stage advance remains one tap; no confirm dialog (constitution III).
Idempotency and offline queue behavior unchanged ([offline-sync.md](./offline-sync.md)).

### Customer detail

MUST show (FR-006):
- Identity header + formatted phone
- Chip rail: Call, WhatsApp (optional), New order, Measurements, Edit
- 3 StatCards: Total orders, Total spent, Balance due
- Recent orders ListRows
- Fashionista Social / account-link panel
- Privacy copy on contact import remains exact:
  “We only read the single contact you select. Your contacts are never uploaded or shared.”

### Feed

- Script **Fashionista** wordmark header (no Following/Suggested segmented control on feed; discovery is `/explore`).
- Post cards: full-bleed 1:1 media, icon action row, caption, like/comment/repost counts, author row
- Empty following: terracotta empty state + CTA to Explore, not a dead end

### Explore

- Search people and hashtags; filter chips; trending hashtag rail; 3-column photo grid

### Activity

- Filter pills: All / Social / Studio / You (unread)
- Social-style rows with avatars; `/settings/notifications/inbox` redirects here

### Profile

- Hero with warm wash, stat tiles, Posts/Likes tabs with photo grid
- Own profile: Studio or My measurements, Edit profile, Share profile; hamburger menu for atelier links

### Settings

- Grouped `ListRow`s (Business, Notifications, Inbox, Export)
- `SyncStatus` visible on the hub
- NotificationBell remains reachable from the hub header

---

## 5. Responsive

| Breakpoint | Layout |
|------------|--------|
| default (0–639px) | Single column, full-bleed canvas, bottom TabBar |
| `sm` 640px+ | Content `min(100%, 40rem)` centered |
| `lg` 1024px+ | Optional list \| detail split on `/customers` and `/orders` only |

Do not hide TabBar below `lg`. Do not introduce a desktop-only information
architecture.

---

## 6. Motion & reduced motion

- Press/opacity 150–200ms `ease-out`.
- Landing/auth MAY use one `fade-rise` entrance (`.enter`); stage step
  fill/color ≤200ms.
- Active tab uses terracotta tint (no stitch underline).
- `@media (prefers-reduced-motion: reduce)`: no transform/width animation;
  instant state change is required; grain overlay disabled.

---

## 7. Accessibility

- Visible labels on all inputs (placeholder is not a label).
- `:focus-visible` ring: 3px `var(--brand)`, offset 2px.
- Contrast AA for body and muted-on-canvas.
- Tab bar and stage tracker expose `aria-current`.
- Destructive actions (delete customer) keep an explicit confirm.

---

## 8. Out of scope

- New API routes or schema (except thin explore/search helpers)
- User-selectable light/dark theme toggle (app is dark-first Atelier Noir)
- Native store shells
- Configurable production stages
- Icon-only navigation
- Floating action button (center + is a tab item)
