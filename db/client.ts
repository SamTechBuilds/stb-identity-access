import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema";

// Server-only. Never imported from src/ (the frontend bundle) — DATABASE_URL
// must never reach client code; only files under api/** import this module.
//
// We use the Pool-based driver (not neon-http) specifically because it
// supports real multi-statement transactions via db.transaction(), which
// the identity-number allocator (db/numbering.ts) relies on for atomicity.
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to your Vercel/local environment.");
}

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
export type Database = typeof db;

// The type of `tx` inside db.transaction(async (tx) => { ... }). Functions
// that must run inside a transaction (e.g. db/numbering.ts, api/_lib/cards.ts)
// accept `Tx` so they can be called with either a transaction handle or,
// for read-only helpers, the top-level `db`.
export type Tx = Parameters<Database["transaction"]>[0] extends (tx: infer T, ...rest: never[]) => unknown
  ? T
  : never;

// Accepted by helpers (logAction, etc.) that may run either inside a
// transaction or standalone against the top-level `db`.
export type AnyDb = Database | Tx;

