import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "shared/schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}

// export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test database connection
pool.on("connect", () => {
  console.log("[DB] Connected to PostgreSQL database");
});

pool.on("error", (err: Error) => {
  console.error("[DB] Unexpected error on idle client", err);
  process.exit(-1);
});

// Test connection on startup
export async function testConnection(): Promise<void> {
  try {
    const client = await pool.connect();
    await client.query("SELECT NOW()");
    client.release();
    console.log("[DB] Database connection test successful");
  } catch (error) {
    console.error("[DB] Database connection test failed:", error);
    throw error;
  }
}

export const db = drizzle(pool, { schema });
