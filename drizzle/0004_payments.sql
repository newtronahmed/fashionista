CREATE TYPE "payment_method" AS ENUM ('cash', 'mobile_money', 'other');

CREATE TABLE "payments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "designer_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "amount_minor" integer NOT NULL CHECK ("amount_minor" > 0),
  "method" payment_method NOT NULL,
  "paid_at" timestamptz NOT NULL,
  "notes" text,
  "idempotency_key" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("designer_user_id", "idempotency_key")
);
CREATE INDEX "payments_order_idx" ON "payments" ("order_id");
