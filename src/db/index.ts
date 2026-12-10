import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { db?: Database };

function createDb(): Database {
  const client = postgres(getEnv().DATABASE_URL, { max: 5, idle_timeout: 30 });
  return drizzle(client, { schema });
}

/** Satu pool koneksi per proses; disimpan di globalThis agar HMR tidak membuat pool baru. */
export function getDb(): Database {
  globalForDb.db ??= createDb();
  return globalForDb.db;
}
