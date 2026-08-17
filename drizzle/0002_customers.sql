CREATE TYPE "account_link_status" AS ENUM ('pending', 'active', 'revoked');
CREATE TYPE "account_link_match" AS ENUM ('phone');

CREATE TABLE "customers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "designer_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "full_name" text NOT NULL,
  "phone_e164" text NOT NULL,
  "email" text,
  "address" text,
  "gender" text,
  "notes" text,
  "tags" text[] NOT NULL DEFAULT '{}',
  "linked_user_id" uuid REFERENCES "user_accounts"("id"),
  "deleted_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "customers_designer_name_idx" ON "customers" ("designer_user_id", "full_name");
CREATE INDEX "customers_designer_phone_idx" ON "customers" ("designer_user_id", "phone_e164");

CREATE TABLE "customer_account_links" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "customer_id" uuid NOT NULL UNIQUE REFERENCES "customers"("id") ON DELETE CASCADE,
  "designer_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "customer_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "status" account_link_status NOT NULL DEFAULT 'pending',
  "matched_by" account_link_match NOT NULL DEFAULT 'phone',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
