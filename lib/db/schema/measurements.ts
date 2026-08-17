import { index, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { measurementUnit, userAccounts } from "./auth";
import { customers } from "./crm";

export const measurementOwnerType = pgEnum("measurement_owner_type", [
  "crm_local",
  "user_owned",
]);
export const measurementShareStatus = pgEnum("measurement_share_status", [
  "requested",
  "approved",
  "declined",
  "revoked",
]);

export const measurementSets = pgTable("measurement_sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerType: measurementOwnerType("owner_type").notNull(),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "cascade" }),
  ownerUserId: uuid("owner_user_id").references(() => userAccounts.id, { onDelete: "cascade" }),
  designerUserId: uuid("designer_user_id").references(() => userAccounts.id, {
    onDelete: "cascade",
  }),
  label: text("label").notNull(),
  unit: measurementUnit("unit").notNull().default("cm"),
  standardFields: jsonb("standard_fields").$type<Record<string, number>>().notNull().default({}),
  customFields: jsonb("custom_fields")
    .$type<Array<{ name: string; value: number }>>()
    .notNull()
    .default([]),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const measurementShares = pgTable(
  "measurement_shares",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    measurementSetId: uuid("measurement_set_id")
      .notNull()
      .references(() => measurementSets.id, { onDelete: "cascade" }),
    designerUserId: uuid("designer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    customerUserId: uuid("customer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    status: measurementShareStatus("status").notNull().default("requested"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("measurement_shares_designer_status_idx").on(table.designerUserId, table.status),
    index("measurement_shares_customer_status_idx").on(table.customerUserId, table.status),
  ],
);
