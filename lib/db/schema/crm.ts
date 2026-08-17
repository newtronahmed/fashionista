import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { userAccounts } from "./auth";

export const accountLinkStatus = pgEnum("account_link_status", [
  "pending",
  "active",
  "revoked",
]);
export const accountLinkMatch = pgEnum("account_link_match", ["phone"]);

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    designerUserId: uuid("designer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phoneE164: text("phone_e164").notNull(),
    email: text("email"),
    address: text("address"),
    gender: text("gender"),
    notes: text("notes"),
    tags: text("tags").array().notNull().default([]),
    linkedUserId: uuid("linked_user_id").references(() => userAccounts.id),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("customers_designer_name_idx").on(table.designerUserId, table.fullName),
    index("customers_designer_phone_idx").on(table.designerUserId, table.phoneE164),
  ],
);

export const customerAccountLinks = pgTable(
  "customer_account_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    designerUserId: uuid("designer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    customerUserId: uuid("customer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    status: accountLinkStatus("status").notNull().default("pending"),
    matchedBy: accountLinkMatch("matched_by").notNull().default("phone"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("customer_account_link_unique").on(table.customerId)],
);
