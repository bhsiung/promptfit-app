/**
 * Drizzle ORM — D1 database wrapper
 * Usage: const db = getDb(c.env.DB);
 */
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../drizzle/schema";

export function getDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

export type AppDatabase = ReturnType<typeof getDb>;
