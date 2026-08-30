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

/** Vercel lambdas must not open a 10-connection pool per isolate. */
const isServerless = Boolean(process.env.VERCEL);

const sql =
  globalDatabase.sql ??
  postgres(getServerEnv().DATABASE_URL, {
    max: isServerless ? 1 : process.env.NODE_ENV === "production" ? 10 : 1,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
  });

// Reuse across hot reload and warm Vercel isolates.
globalDatabase.sql = sql;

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
