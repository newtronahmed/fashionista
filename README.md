# StitchDesk

Mobile-first Next.js PWA for fashion designers to manage customers, orders,
production stages, payments, measurements, lightweight social, notifications,
and offline-tolerant sync.

## Local setup

Requirements: Node.js 22+, PostgreSQL 16+, and npm.

```bash
npm install
cp .env.example .env.local
npm run db:migrate
npm run dev
```

The equivalent pnpm workflow is `pnpm install`, `pnpm db:migrate`, then
`pnpm dev`.

Open <http://localhost:3000>. With `OTP_PROVIDER=mock`, one-time codes appear
only in the server terminal (masked phone). Phone remains the account identity;
OTP delivery is email via Resend when `OTP_PROVIDER=resend`. Never use the mock
provider in production (boot fails if `NODE_ENV=production` and provider is mock).

## PWA installability

StitchDesk ships as an installable Progressive Web App:

- Web app manifest: `app/manifest.ts` (name, theme color, icons under `public/icons/`)
- Service worker: `workers/sw.ts` caches the shell plus recent list/detail GETs and
  falls back to `/offline`
- Registration: `components/pwa-register.tsx` in the root layout
- Install check: open the app over HTTPS (or localhost), confirm manifest + SW in
  DevTools Application panel, then use browser “Install app” / Add to Home Screen

Offline notes: recent customers/orders can be viewed from cache; stage, note, and
payment mutations queue in IndexedDB and flush via `POST /api/v1/sync/mutations`.
Measurement share approvals and contact import require online connectivity.

## Optional integrations

| Variable | Purpose |
|----------|---------|
| `OTP_PROVIDER` | `mock` (local log) or `resend` (email OTP). Production must use `resend`. |
| `RESEND_API_KEY` | Resend API key; required when `OTP_PROVIDER=resend` |
| `RESEND_FROM_EMAIL` | Verified sender, e.g. `StitchDesk <onboarding@yourdomain.com>` |
| `NEXT_PUBLIC_OTP_DELIVERY` | Optional UI hint: `email` or `log` |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web Push; omit for mock-friendly local notifications |
| `S3_ENDPOINT` | Optional for AWS S3. Required for MinIO / R2 / Spaces API base URL |
| `S3_REGION` | Bucket region (e.g. `eu-north-1`) |
| `S3_BUCKET` | Private bucket name |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | IAM (or compatible) credentials with PutObject + GetObject |

Leave `S3_*` empty for local mock uploads (asset rows only). Production
requires region, bucket, and keys (plus endpoint for non-AWS hosts) or
`POST /api/v1/media/upload-url` returns 501.

### IAM policy (AWS)

Attach to the IAM user/key used by the app (replace bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StitchDeskMedia",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::stichdesk/*"
    }
  ]
}
```

`AccessDenied` on PUT almost always means this policy is missing — CORS is
already fine if the browser shows HTTP 403 with an XML body.

## Validation

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Manual scenarios: [`specs/001-stitchdesk-mvp/quickstart.md`](specs/001-stitchdesk-mvp/quickstart.md)  
UI shell checks (phone viewport, a11y, offline chrome): V10–V12 in that guide.  
Latest run notes: [`specs/001-stitchdesk-mvp/quickstart-results.md`](specs/001-stitchdesk-mvp/quickstart-results.md)

## Media

Photos use short-lived signed PUT (upload) and signed GET (display) against a
**private** S3-compatible bucket. Client images are compressed in
`lib/media/compress.ts` before upload (max 5 MB after compression).

### Bucket checklist

1. Create a private bucket (block public ACLs / public list).
2. CORS — allow the app origin to PUT with `Content-Type`:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type", "*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

Replace `AllowedOrigins` with `NEXT_PUBLIC_APP_URL` in production (HTTPS).
`AllowedHeaders` must include `Content-Type` (signed on PUT).

3. Fill `S3_REGION`, `S3_BUCKET`, and keys. For AWS you can leave `S3_ENDPOINT`
   empty (recommended). For MinIO/R2 set `S3_ENDPOINT` explicitly.
4. Confirm: upload an order photo, then reload detail — the image should render
   from a presigned URL (not the raw `storageKey` text).

Without `S3_*`, development still registers `media_assets` rows (`mock: true`)
so CRM/order flows keep working; binary bytes are not stored.
