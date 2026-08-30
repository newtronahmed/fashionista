# Fashionista HTTP API Contract (MVP)

**Base path**: `/api/v1`  
**Auth**: Session cookie after OTP verify (`Sd-Session`)  
**Format**: JSON; money fields are integer minor units; phones E.164  
**Idempotency**: Header `Idempotency-Key` required on stage advance and payment create  

Errors: `{ "error": { "code": string, "message": string } }` with 4xx/5xx.

---

## Auth

### POST /auth/otp/request
Request an OTP challenge. Phone is the account identity. Delivery is mock (server
log) or Resend email depending on `OTP_PROVIDER`.

```json
{ "phoneE164": "+233501234567", "email": "ama@example.com" }
```

`email` is required when `OTP_PROVIDER=resend`; optional for `mock`.

**200**: `{ "ok": true, "expiresInSec": 600 }` (no code in response)  
**400**: `EMAIL_REQUIRED` / `INVALID_EMAIL`  
**429**: rate limited (`OTP_RATE_LIMITED`)  
**502**: `OTP_DELIVERY_FAILED` (Resend send failure)

### POST /auth/otp/verify
```json
{ "phoneE164": "+233501234567", "code": "123456", "email": "ama@example.com" }
```

Optional `email` may be stored on the user when unset (unique constraint applies).

**200**: `{ "user": UserSummary, "onboardingComplete": boolean }` + Set-Cookie  
**401**: invalid/expired code  
**409**: `EMAIL_CONFLICT` / `EMAIL_IN_USE`

### POST /auth/logout
**204**

### GET /auth/me
**200**: `{ "user": UserSummary, "profile": Profile }`

### PATCH /auth/onboarding
```json
{
  "role": "designer",
  "displayName": "Ama Mensah",
  "businessName": "Ama Stitches",
  "bio": "...",
  "location": "Accra",
  "photoAssetId": null,
  "measurementUnit": "cm"
}
```

**200**: updated user+profile  
**400**: designer missing businessName

---

## Customers (designer)

### GET /customers?query=&tag=
**200**: `{ "items": CustomerListItem[] }`

### POST /customers
```json
{
  "fullName": "Kofi Asante",
  "phoneE164": "+23320...",
  "email": null,
  "address": null,
  "gender": null,
  "notes": null,
  "tags": ["bridal"]
}
```

### GET /customers/{id}
**200**: CustomerDetail including `totals: { totalOrders, totalSpentMinor, balanceDueMinor }`, `recentOrders`, `linkedUser`, `fashionistaAccount: { found, userId? }`

### PATCH /customers/{id}
### DELETE /customers/{id}
Soft-delete; **409** if business rule blocks (document: soft-delete always allowed, lists hide)

### POST /customers/{id}/account-link/check
Lookup Fashionista user by customer phone.

**200**: `{ "found": true, "userId": "...", "displayName": "..." }` | `{ "found": false }`

### POST /customers/{id}/account-link
```json
{ "customerUserId": "..." }
```
Creates/activates link when eligible.

---

## Measurements

### GET /customers/{id}/measurements
Local CRM sets for designer; **403** if not owner.

### POST /customers/{id}/measurements
Create local `crm_local` set.

### GET /measurements/{id}
Authz: owner designer (local) OR customer owner OR designer with approved share.

### POST /measurements/share/request
```json
{ "customerId": "...", "measurementSetId": "..." }
```
**201**: share `requested`; notifies customer

### POST /measurements/share/{shareId}/respond
```json
{ "decision": "approved" }
```
`approved` | `declined` — customer only

### POST /measurements/share/{shareId}/revoke
Customer (or policy) → `revoked`

---

## Orders

### GET /orders?view=active|completed|overdue&customerId=&query=
Each item includes `stage`, `dueDate`, `overdue`, financial summary fields.

### POST /orders
```json
{
  "customerId": "...",
  "description": "Kente jacket",
  "dueDate": "2026-09-01",
  "totalPriceMinor": 150000,
  "estimatedCostsMinor": 40000,
  "notes": null,
  "photoAssetIds": []
}
```
Starts at `new_order`.

### GET /orders/{id}
Detail: stage, events, payments, photos, `amountPaidMinor`, `balanceDueMinor`, `profitMinor`, `overpaid`.

### POST /orders/{id}/stage/advance
Headers: `Idempotency-Key: <uuid>`  
**200**: `{ "order": OrderDetail, "fromStage": "...", "toStage": "..." }`  
**409**: already at `delivered` or duplicate key with different payload

### PATCH /orders/{id}
Notes, due date, costs, photos (not arbitrary stage jumps).

### DELETE /orders/{id}
Soft-delete

---

## Payments

### POST /orders/{id}/payments
Headers: `Idempotency-Key`  
```json
{
  "amountMinor": 50000,
  "method": "mobile_money",
  "paidAt": "2026-08-16T12:00:00Z",
  "notes": null
}
```
**201**: payment + refreshed order financials

### GET /orders/{id}/payments
### GET /reports/summary
**200**: `{ "totalRevenueMinor": n, "outstandingBalanceMinor": n, "currencyCode": "GHS" }`

---

## Social

### GET /feed?mode=following|suggested
### POST /posts `{ "caption": "...", "photoAssetIds": ["..."], "createdFromOrderId": null }`
### POST /posts/{id}/like
### DELETE /posts/{id}/like
### POST /posts/{id}/comments `{ "body": "..." }`
### POST /posts/{id}/repost
### POST /users/{id}/follow
### DELETE /users/{id}/follow
### GET /users/{id}/profile — public profile + posts + counts

---

## Notifications & settings

### GET /notifications?cursor=
### POST /notifications/{id}/read
### POST /notifications/read-all
### GET /settings
### PATCH /settings
Notification category toggles, units, privacy, business profile fields.

### POST /push/subscribe
### DELETE /push/subscribe

---

## Media

### POST /media/upload-url
```json
{ "contentType": "image/jpeg", "purpose": "order" }
```
**200**: `{ "assetId": "...", "uploadUrl": "...", "storageKey": "...", "mock": false, "maxBytes": 5242880 }`  
When S3 is unset in non-production: `uploadUrl` is `null` and `mock` is `true`.  
**501**: production without complete `S3_*` configuration (`MEDIA_NOT_CONFIGURED`)

---

## Export & sync

### GET /export/customers.csv
### GET /export/orders.csv
Authenticated designer download.

### POST /sync/mutations
Batch apply queued offline mutations:

```json
{
  "mutations": [
    {
      "id": "client-uuid",
      "type": "stage_advance",
      "idempotencyKey": "...",
      "payload": { "orderId": "...", "expectedFromStage": "fitting" }
    }
  ]
}
```

**200**: `{ "results": [ { "id": "...", "status": "synced"|"failed", "error": null } ] }`

---

## Shared shapes

**UserSummary**: `{ id, phoneE164, role, onboardingComplete }`  
**CustomerListItem**: `{ id, fullName, phoneE164, tags, balanceDueMinor }`  
**OrderListItem**: `{ id, customerName, stage, dueDate, overdue, balanceDueMinor, totalPriceMinor }`
