import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { userAccounts } from "./auth";

export const mediaPurpose = pgEnum("media_purpose", ["profile", "order", "post"]);

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => userAccounts.id, { onDelete: "cascade" }),
  storageKey: text("storage_key").notNull(),
  contentType: text("content_type").notNull(),
  purpose: mediaPurpose("purpose").notNull(),
  orderId: uuid("order_id"),
  postId: uuid("post_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
