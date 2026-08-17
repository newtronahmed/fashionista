CREATE TYPE "public"."measurement_owner_type" AS ENUM('crm_local', 'user_owned');--> statement-breakpoint
CREATE TYPE "public"."measurement_share_status" AS ENUM('requested', 'approved', 'declined', 'revoked');--> statement-breakpoint
CREATE TABLE "measurement_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_type" "measurement_owner_type" NOT NULL,
	"customer_id" uuid,
	"owner_user_id" uuid,
	"designer_user_id" uuid,
	"label" text NOT NULL,
	"unit" "measurement_unit" DEFAULT 'cm' NOT NULL,
	"standard_fields" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"custom_fields" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE TABLE "measurement_shares" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"measurement_set_id" uuid NOT NULL,
	"designer_user_id" uuid NOT NULL,
	"customer_user_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"status" "measurement_share_status" DEFAULT 'requested' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
ALTER TABLE "measurement_sets" ADD CONSTRAINT "measurement_sets_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_sets" ADD CONSTRAINT "measurement_sets_owner_user_id_user_accounts_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_sets" ADD CONSTRAINT "measurement_sets_designer_user_id_user_accounts_id_fk" FOREIGN KEY ("designer_user_id") REFERENCES "public"."user_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_shares" ADD CONSTRAINT "measurement_shares_measurement_set_id_measurement_sets_id_fk" FOREIGN KEY ("measurement_set_id") REFERENCES "public"."measurement_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_shares" ADD CONSTRAINT "measurement_shares_designer_user_id_user_accounts_id_fk" FOREIGN KEY ("designer_user_id") REFERENCES "public"."user_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_shares" ADD CONSTRAINT "measurement_shares_customer_user_id_user_accounts_id_fk" FOREIGN KEY ("customer_user_id") REFERENCES "public"."user_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "measurement_shares" ADD CONSTRAINT "measurement_shares_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "measurement_shares_designer_status_idx" ON "measurement_shares" USING btree ("designer_user_id","status");--> statement-breakpoint
CREATE INDEX "measurement_shares_customer_status_idx" ON "measurement_shares" USING btree ("customer_user_id","status");
