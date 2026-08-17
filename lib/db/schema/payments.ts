import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { userAccounts } from "./auth";
import { orders } from "./orders";

export const paymentMethod = pgEnum("payment_method", [
  "cash",
  "mobile_money",
  "other",
]);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    designerUserId: uuid("designer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    amountMinor: integer("amount_minor").notNull(),
    method: paymentMethod("method").notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull(),
    notes: text("notes"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("payments_order_idx").on(table.orderId),
    uniqueIndex("payments_designer_idempotency_unique").on(
      table.designerUserId,
      table.idempotencyKey,
    ),
  ],
);
