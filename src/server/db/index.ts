import { Pool } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import { getServerEnv, requireEnvVar } from "@/config/env";
import * as schema from "./schema";

export type Database = NeonDatabase<typeof schema>;

type GlobalDbState = {
  __roadixPool?: Pool;
  __roadixDb?: Database;
};

const globalForDb = globalThis as unknown as GlobalDbState;

function getOrCreatePool(): Pool {
  if (!globalForDb.__roadixPool) {
    globalForDb.__roadixPool = new Pool({
      connectionString: requireEnvVar("DATABASE_URL"),
    });
  }
  return globalForDb.__roadixPool;
}

export function getDb(): Database {
  if (!globalForDb.__roadixDb) {
    globalForDb.__roadixDb = drizzle({ client: getOrCreatePool(), schema });
  }
  return globalForDb.__roadixDb;
}

export type DatabaseHealthResult =
  | { status: "not_configured" }
  | { status: "connected"; latencyMs: number }
  | { status: "error"; message: string };

export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  if (!getServerEnv().DATABASE_URL) {
    return { status: "not_configured" };
  }

  const startedAt = Date.now();
  try {
    await getDb().execute(sql`select 1`);
    return { status: "connected", latencyMs: Date.now() - startedAt };
  } catch (error) {
    console.error("[DB_HEALTH_CHECK_FAILED]", error);
    return { status: "error", message: "Database connectivity check failed." };
  }
}
