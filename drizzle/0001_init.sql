CREATE TYPE "user_role" AS ENUM ('designer', 'customer');
CREATE TYPE "measurement_unit" AS ENUM ('cm', 'in');
CREATE TYPE "media_purpose" AS ENUM ('profile', 'order', 'post');

CREATE TABLE "user_accounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "phone_e164" text NOT NULL UNIQUE,
  "email" text UNIQUE,
  "role" user_role,
  "onboarding_complete" boolean NOT NULL DEFAULT false,
  "measurement_unit" measurement_unit NOT NULL DEFAULT 'cm',
  "locale" text NOT NULL DEFAULT 'en-GH',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "profiles" (
  "user_id" uuid PRIMARY KEY REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "display_name" text NOT NULL,
  "business_name" text,
  "bio" text,
  "location" text,
  "photo_asset_id" uuid,
  "currency_code" text NOT NULL DEFAULT 'GHS',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "otp_challenges" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "phone_e164" text NOT NULL,
  "code_hash" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "attempts" integer NOT NULL DEFAULT 0,
  "consumed_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "otp_challenges_phone_idx" ON "otp_challenges" ("phone_e164", "created_at");

CREATE TABLE "sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamptz NOT NULL,
  "revoked_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "sessions_user_idx" ON "sessions" ("user_id");

CREATE TABLE "media_assets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "owner_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "storage_key" text NOT NULL,
  "content_type" text NOT NULL,
  "purpose" media_purpose NOT NULL,
  "order_id" uuid,
  "post_id" uuid,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
