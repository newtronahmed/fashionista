import {
  date,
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
import { customers } from "./crm";

export const orderStage = pgEnum("order_stage", [
  "new_order",
  "materials_bought",
  "cutting_started",
  "sewing_in_progress",
  "fitting",
  "completed",
  "delivered",
]);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    designerUserId: uuid("designer_user_id")
      .notNull()
      .references(() => userAccounts.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    description: text("description").notNull(),
    dueDate: date("due_date", { mode: "string" }).notNull(),
    stage: orderStage("stage").notNull().default("new_order"),
    totalPriceMinor: integer("total_price_minor").notNull(),
    estimatedCostsMinor: integer("estimated_costs_minor").notNull().default(0),
    currencyCode: text("currency_code").notNull().default("GHS"),
    notes: text("notes"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("orders_designer_stage_idx").on(table.designerUserId, table.stage),
    index("orders_designer_due_idx").on(table.designerUserId, table.dueDate),
    index("orders_customer_idx").on(table.customerId),
  ],
);

export const orderStageEvents = pgTable(
  "order_stage_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    fromStage: orderStage("from_stage"),
    toStage: orderStage("to_stage").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    clientQueuedAt: timestamp("client_queued_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("order_stage_event_idempotency_unique").on(
      table.orderId,
      table.idempotencyKey,
    ),
  ],
);
