import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getServerEnv } from "./env";
import * as authSchema from "./schema/auth";
import * as crmSchema from "./schema/crm";
import * as mediaSchema from "./schema/media";
import * as measurementSchema from "./schema/measurements";
import * as notificationSchema from "./schema/notifications";
import * as orderSchema from "./schema/orders";
import * as paymentSchema from "./schema/payments";
import * as socialSchema from "./schema/social";

const globalDatabase = globalThis as unknown as {
  sql?: ReturnType<typeof postgres>;
};

const sql =
  globalDatabase.sql ??
  postgres(getServerEnv().DATABASE_URL, {
    max: process.env.NODE_ENV === "production" ? 10 : 1,
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") globalDatabase.sql = sql;

export const db = drizzle(sql, {
  schema: {
    ...authSchema,
    ...crmSchema,
    ...mediaSchema,
    ...measurementSchema,
    ...notificationSchema,
    ...orderSchema,
    ...paymentSchema,
    ...socialSchema,
  },
});
