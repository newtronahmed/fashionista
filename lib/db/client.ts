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

const schema = {
  ...authSchema,
  ...crmSchema,
  ...mediaSchema,
  ...measurementSchema,
  ...notificationSchema,
  ...orderSchema,
  ...paymentSchema,
  ...socialSchema,
};

type Sql = ReturnType<typeof postgres>;
type AppDatabase = ReturnType<typeof drizzle<typeof schema>>;

const globalDatabase = globalThis as unknown as {
  sql?: Sql;
  db?: AppDatabase;
};

/** Creates a postgres.js pool sized for Vercel isolates or a long-lived Node process. */
function createSql(): Sql {
  const isServerless = Boolean(process.env.VERCEL);
  return postgres(getServerEnv().DATABASE_URL, {
    max: isServerless ? 1 : process.env.NODE_ENV === "production" ? 10 : 1,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
  });
}

/** Shared Drizzle client. Lazy so `next build` can analyze routes before runtime env is read. */
export const db: AppDatabase = new Proxy({} as AppDatabase, {
  get(_target, property, receiver) {
    if (!globalDatabase.db) {
      globalDatabase.sql ??= createSql();
      globalDatabase.db = drizzle(globalDatabase.sql, { schema });
    }
    return Reflect.get(globalDatabase.db, property, receiver);
  },
});
