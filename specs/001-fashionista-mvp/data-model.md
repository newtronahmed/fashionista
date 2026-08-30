# Data Model: Fashionista MVP

**Feature**: `001-fashionista-mvp`  
**Date**: 2026-08-17 (UI view model added) · originally 2026-08-16  
**Source**: [spec.md](./spec.md) entities + [research.md](./research.md)

## Conventions

- IDs: UUID v7 (time-sortable) unless noted
- Money: integer **minor units** + `currencyCode` (default `GHS`)
- Phones: stored E.164; display formatted in UI
- Timestamps: `createdAt` / `updatedAt` UTC
- Soft delete: `deletedAt` on Customer and Order where noted

---

## Entity Relationship Overview

```text
UserAccount 1──1 Profile
UserAccount 1──* Session
UserAccount 1──* OtpChallenge
UserAccount 1──* PushSubscription
UserAccount 1──* Notification
UserAccount 1──* SocialPost
UserAccount *──* UserAccount (Follow)

UserAccount (designer) 1──* Customer
Customer 0──1 UserAccount (linked customer user)
Customer 1──* MeasurementSet (local)
Customer 1──* Order
Order 1──* Payment
Order 1──* MediaAsset
Order *──* stage history (OrderStageEvent)

CustomerAccountLink (designer Customer ↔ customer UserAccount)
MeasurementShare (request/approve between designer & customer user)
MeasurementSet may be owned by Customer (local) or UserAccount (customer-owned shared source)
```

---

## Entities

### UserAccount

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| phoneE164 | string | unique, required |
| email | string? | optional, unique if set |
| role | enum | `designer` \| `customer` (single role MVP) |
| onboardingComplete | boolean | false until profile done |
| measurementUnit | enum | `cm` \| `in` (default `cm`) |
| locale | string | default `en-GH` |
| createdAt / updatedAt | datetime | |

**Validation**: Phone must parse as valid international number. Role immutable in MVP (no switch).

### Profile

| Field | Type | Rules |
|-------|------|--------|
| userId | UUID | PK/FK UserAccount |
| displayName | string | required after onboarding |
| businessName | string? | required if role=designer |
| bio | string? | |
| location | string? | |
| photoAssetId | UUID? | FK MediaAsset |
| currencyCode | string | default `GHS` |

### OtpChallenge

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| phoneE164 | string | |
| codeHash | string | never store plaintext |
| expiresAt | datetime | short TTL (e.g. 10 min) |
| attempts | int | max attempts then lock |
| consumedAt | datetime? | |

### Session

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| userId | UUID | FK |
| tokenHash | string | |
| expiresAt | datetime | |
| revokedAt | datetime? | |

### Customer (CRM record, designer-owned)

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| designerUserId | UUID | FK UserAccount (role designer) |
| fullName | string | required |
| phoneE164 | string | required |
| email | string? | |
| address | string? | |
| gender | string? | |
| notes | string? | |
| tags | string[] | |
| linkedUserId | UUID? | FK UserAccount when linked |
| deletedAt | datetime? | soft delete |
| createdAt / updatedAt | datetime | |

**Validation**: Unique warning (not hard unique) on `(designerUserId, phoneE164)`. Cannot hard-delete if active Orders exist—soft-delete only.

**Derived (not stored or cached carefully)**: totalOrders, totalSpent, balanceDue from Orders/Payments.

### CustomerAccountLink

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| customerId | UUID | FK Customer |
| designerUserId | UUID | FK |
| customerUserId | UUID | FK UserAccount |
| status | enum | `pending` \| `active` \| `revoked` |
| matchedBy | enum | `phone` |
| createdAt / updatedAt | datetime | |

**Rules**: At most one `active` link per Customer. Match key = phoneE164.

### MeasurementSet

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| ownerType | enum | `crm_local` \| `user_owned` |
| customerId | UUID? | required if crm_local |
| ownerUserId | UUID? | required if user_owned |
| designerUserId | UUID? | designer who created local set |
| label | string | e.g. style/date name |
| unit | enum | `cm` \| `in` |
| standardFields | JSON | keyed body measurements |
| customFields | JSON | {name, value}[] |
| notes | string? | |
| createdAt / updatedAt | datetime | |

**Authz**: `crm_local` visible only to owning designer. `user_owned` visible to owner; to designers only via approved MeasurementShare.

### MeasurementShare

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| measurementSetId | UUID | FK |
| designerUserId | UUID | FK |
| customerUserId | UUID | FK |
| customerId | UUID | FK CRM row |
| status | enum | `requested` \| `approved` \| `declined` \| `revoked` |
| createdAt / updatedAt | datetime | |

**State transitions**:
- `requested` → `approved` | `declined` (customer)
- `approved` → `revoked` (customer or unlink)
- Terminal: `declined` (new request may create new row)

### Order

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| designerUserId | UUID | FK |
| customerId | UUID | FK |
| description | string | style/description |
| dueDate | date | |
| stage | enum | see stages |
| totalPriceMinor | int | ≥ 0 |
| estimatedCostsMinor | int | ≥ 0, default 0 |
| currencyCode | string | default profile currency |
| notes | string? | |
| deletedAt | datetime? | |
| createdAt / updatedAt | datetime | |

**Stages (ordered, fixed)**:
1. `new_order`
2. `materials_bought`
3. `cutting_started`
4. `sewing_in_progress`
5. `fitting`
6. `completed`
7. `delivered`

**Transitions**: One-tap advance only to next stage (no skip). Idempotent advance with idempotency key. **Overdue**: `dueDate < today` AND `stage ≠ delivered`.

**Derived**: `amountPaidMinor` = sum(Payment.amountMinor); `balanceDueMinor` = max(total − paid, 0); `overpaid` = paid > total; `profitMinor` = paid − estimatedCosts.

### OrderStageEvent

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| orderId | UUID | FK |
| fromStage | enum? | null on create |
| toStage | enum | |
| idempotencyKey | string | unique per order |
| clientQueuedAt | datetime? | offline origin |
| createdAt | datetime | |

### Payment

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| orderId | UUID | FK |
| designerUserId | UUID | FK |
| amountMinor | int | > 0 |
| method | enum/string | `cash` \| `mobile_money` \| other |
| paidAt | datetime | |
| notes | string? | |
| idempotencyKey | string | unique per designer |
| createdAt | datetime | |

### MediaAsset

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| ownerUserId | UUID | FK |
| storageKey | string | |
| contentType | string | |
| purpose | enum | `profile` \| `order` \| `post` |
| orderId | UUID? | |
| postId | UUID? | |
| createdAt | datetime | |

### SocialPost

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| authorUserId | UUID | FK |
| caption | string | |
| createdFromOrderId | UUID? | optional attribution |
| createdAt / updatedAt | datetime | |

### PostLike / PostComment / PostRepost

Standard social edges keyed by `postId` + `userId`; comments include `body` text.

### Follow

| Field | Type | Rules |
|-------|------|--------|
| followerUserId | UUID | |
| followingUserId | UUID | typically designer |
| createdAt | datetime | |
| PK | (follower, following) | no self-follow |

### Notification

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| userId | UUID | recipient |
| category | enum | order_stage, measurement, payment, social, reminder |
| title | string | |
| body | string | |
| entityType / entityId | string/UUID | deep link target |
| readAt | datetime? | |
| createdAt | datetime | |

### PushSubscription

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | PK |
| userId | UUID | |
| endpoint | string | |
| keys | JSON | p256dh, auth |
| createdAt | datetime | |

### SyncQueueItem (client-side IndexedDB; mirrored ack on server)

| Field | Type | Rules |
|-------|------|--------|
| id | UUID | client-generated |
| type | enum | `stage_advance` \| `note_update` \| `payment_create` |
| payload | JSON | |
| status | enum | `pending` \| `synced` \| `failed` |
| lastError | string? | |

Server accepts same idempotency keys as domain mutations.

### NotificationPreference / PrivacySettings

Stored on UserAccount or side table: per-category push toggles; privacy flags for profile visibility.

---

## Indexes (essential)

- Customer `(designerUserId, fullName)`, `(designerUserId, phoneE164)`
- Order `(designerUserId, stage)`, `(designerUserId, dueDate)`, `(customerId)`
- Payment `(orderId)`
- MeasurementShare `(designerUserId, status)`, `(customerUserId, status)`
- Notification `(userId, createdAt DESC)`
- UserAccount `(phoneE164)` unique

---

## Integrity Rules Summary

1. Orders and Customers scoped to `designerUserId`; all mutations check session user.
2. Measurement cross-read requires active link + approved share (except owner and crm_local designer).
3. Stage advances monotonic +1 only; idempotency keys prevent double-advance from sync queue.
4. Soft-deleted customers hidden from default lists; historical orders remain.
5. Contact import never creates a ContactBook entity—only prefills Customer fields.

---

## UI Design Model (presentation increment)

These are **view-layer contracts**, not database tables. They do not persist
beyond session UI state. Domain entities above remain the source of truth.

### DesignToken

Semantic tokens live in `app/globals.css` as CSS custom properties. Tailwind
maps to the same names. Do not introduce a token database.

| Token | Role | MVP value |
|-------|------|-----------|
| `--canvas` | Page background | `#EEF0EA` (cool linen) |
| `--surface` | Cards, sheets, tab bar | `#FAFBF8` |
| `--surface-muted` | Grouped rows, chips | `#E4E7E0` |
| `--ink` | Primary text | `#141816` |
| `--muted` | Secondary text | `#5C6560` (must pass AA on canvas) |
| `--brand` | Primary actions, active tab | `#8F2D56` |
| `--brand-dark` | Pressed primary | `#6F1E42` |
| `--accent` | Money / overdue emphasis only | `#9A7B3C` (brass) |
| `--border` | Hairline rules | `#D5D9D1` |
| `--danger` | Destructive / overdue | `#B42318` |
| `--success` | Synced / complete | `#2F6F4E` |
| `--warning` | Pending / offline / overpaid | `#9A6700` |
| `--radius-sm` | Chips, badges | `0.375rem` |
| `--radius-md` | Inputs, buttons, cards | `0.5rem` |
| `--radius-lg` | Legacy alias (prefer md) | `0.75rem` |
| `--touch` | Min control size | `2.75rem` (44px) |
| `--tabbar-height` | Tab bar + safe area | `4.25rem` + `env(safe-area-inset-bottom)` |
| `--space-1..6` | 4 / 8 / 12 / 16 / 24 / 32 px | |

**Motif**: `.stitch-rule` dashed brand divider; stage tracker uses diamond notches on a stitch thread. Aesthetic name: **Stitch Ledger**.

**Validation**: Contrast of `--ink` and `--muted` on `--canvas`/`--surface`
must meet WCAG 2.2 AA. `--brand` on white text must meet AA for buttons.

### TypeRamp

| Role | Family | Size / line | Use |
|------|--------|-------------|-----|
| `display` | Fraunces | clamp(2rem, 8vw, 3.5rem) / 1.05 | Landing headline |
| `wordmark` | Fraunces | clamp(2.25rem, 9vw, 3.75rem) / 1 | Brand lockup (landing + auth) |
| `title` | Plus Jakarta Sans | 1.5rem / 1.2, weight 700 | Screen `h1` |
| `subtitle` | Plus Jakarta Sans | 1.125rem / 1.3, weight 600 | Section `h2` |
| `body` | Plus Jakarta Sans | 1rem / 1.45 | Default copy |
| `meta` | Plus Jakarta Sans | 0.8125rem / 1.35 | Timestamps, stage labels |
| `tab` | Plus Jakarta Sans | 0.6875rem / 1.2, weight 600 | Tab labels |

### NavigationDestination

| Field | Rules |
|-------|--------|
| id | `home` \| `customers` \| `orders` \| `feed` \| `more` \| `measurements` \| `alerts` \| `settings` |
| href | App Router path |
| icon | Lucide name (see [contracts/ui.md](./contracts/ui.md)) |
| label | ≤ 10 characters |
| role | `designer` \| `customer` \| `both` |
| badge | optional count (unread notifications) |

**Designer set (ordered)**: home, customers, orders, feed, more  
**Customer set (ordered)**: home, measurements, feed, alerts, settings  

Active destination is the longest matching `href` prefix. `aria-current="page"`
required.

### Screen

Inventory of restyled routes. Each screen has exactly one `primaryCta` when
empty (FR-027).

| id | Path | Role | Primary CTA (empty) |
|----|------|------|---------------------|
| landing | `/` | public | Get started → `/sign-in` |
| sign-in | `/sign-in` | public | Send code |
| verify | `/verify` | public | Verify |
| role | `/role` | auth | Continue |
| onboarding | `/onboarding` | auth | Save profile |
| home-designer | `/home` | designer | Add customer |
| home-customer | `/home` | customer | Open measurements |
| customers | `/customers` | designer | Add customer |
| customer-new | `/customers/new` | designer | Save |
| customer-detail | `/customers/[id]` | designer | New order (header chip) |
| customer-edit | `/customers/[id]/edit` | designer | Save |
| customer-measures | `/customers/[id]/measurements` | designer | Add set |
| orders | `/orders` | designer | New order |
| order-new | `/orders/new` | designer | Create order |
| order-detail | `/orders/[id]` | designer | Update Stage (sticky) |
| reports | `/reports` | designer | none (totals view) |
| feed | `/feed` | both | New post (designer) |
| post-new | `/posts/new` | both | Publish |
| profile | `/u/[id]` | both | Follow |
| measures-inbox | `/measurements` | customer | none or Approve |
| settings | `/settings` | both | none |
| settings-* | `/settings/*` | both | Save where forms exist |
| offline | `/offline` | public | Retry |

### ViewState

Shared chrome states every authenticated screen MUST be able to render.

| State | Signal | UI |
|-------|--------|-----|
| `ready` | online, no queue | default |
| `offline` | `navigator.onLine === false` | slim banner; cached data |
| `pending` | SyncQueueItem `pending` | amber `Badge` on mutated row |
| `synced` | queue flushed | green chip, auto-dismiss ≤3s |
| `failed` | queue `failed` | danger badge + retry |
| `empty` | zero list rows | `EmptyState` + one CTA |
| `error` | 4xx/5xx on mutation | `role="alert"` inline |

**State transitions (UI)**:
- `ready` → `offline` on `offline` event; reverse on `online` + flush
- `ready` → `pending` on queued mutation; `pending` → `synced` \| `failed`
- `empty` ↔ `ready` when list length crosses zero

### UiPrimitive

Required shared components (props are the contract; see ui.md for details).

| Primitive | Responsibility |
|-----------|----------------|
| Button | primary / secondary / ghost / danger; min height `--touch` |
| IconButton | 44×44 icon-only with accessible name |
| Card | surface + radius-lg + border |
| StatCard | label + value + optional tone (danger/warning/success) |
| ListRow | 56px+ row: leading, title, subtitle, trailing |
| SearchField | labelled search input, sticky-capable |
| SegmentedControl | 2–4 exclusive options |
| Badge | overdue / pending / synced / overpaid / stage |
| Avatar | photo or initials, 32/40/56 |
| AppHeader | title, optional back, optional trailing action |
| EmptyState | title, description, single Button CTA |
| TabBar | 5 destinations, safe-area, active state |
| OfflineBanner | constitution IV chrome |

### HomeGlance (derived, not stored)

Designer home computes from existing Order/Customer/Payment queries:

| Field | Source |
|-------|--------|
| overdueCount | orders where overdue |
| outstandingMinor | sum of order balanceDue |
| recentCustomers | last 5 customers |
| nextDueOrder | earliest non-delivered dueDate |

Customer home:

| Field | Source |
|-------|--------|
| pendingShareCount | MeasurementShare `requested` |
| unreadNotifications | Notification `readAt` null |
