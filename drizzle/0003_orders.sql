CREATE TYPE "order_stage" AS ENUM (
  'new_order', 'materials_bought', 'cutting_started', 'sewing_in_progress',
  'fitting', 'completed', 'delivered'
);

CREATE TABLE "orders" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "designer_user_id" uuid NOT NULL REFERENCES "user_accounts"("id") ON DELETE CASCADE,
  "customer_id" uuid NOT NULL REFERENCES "customers"("id"),
  "description" text NOT NULL,
  "due_date" date NOT NULL,
  "stage" order_stage NOT NULL DEFAULT 'new_order',
  "total_price_minor" integer NOT NULL CHECK ("total_price_minor" >= 0),
  "estimated_costs_minor" integer NOT NULL DEFAULT 0 CHECK ("estimated_costs_minor" >= 0),
  "currency_code" text NOT NULL DEFAULT 'GHS',
  "notes" text,
  "deleted_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "orders_designer_stage_idx" ON "orders" ("designer_user_id", "stage");
CREATE INDEX "orders_designer_due_idx" ON "orders" ("designer_user_id", "due_date");
CREATE INDEX "orders_customer_idx" ON "orders" ("customer_id");

CREATE TABLE "order_stage_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "from_stage" order_stage,
  "to_stage" order_stage NOT NULL,
  "idempotency_key" text NOT NULL,
  "client_queued_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("order_id", "idempotency_key")
);
