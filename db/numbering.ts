import { sql } from "drizzle-orm";
import type { Tx } from "./client";

const PREFIX: Record<string, string> = {
  employee: "STB",
  intern: "STB-INT",
  contractor: "STB-CON",
};

/**
 * Atomically allocates the next identity number for a member_type/year.
 *
 * `tx` MUST be the transaction handle passed into the callback of
 * `db.transaction(async (tx) => { ... })` — never the top-level `db` — so
 * this increment and the identity_cards/card_issuances inserts that follow
 * it commit or roll back together (see api/_lib/cards.ts: issueCard).
 *
 * The INSERT ... ON CONFLICT DO UPDATE ... RETURNING runs as one atomic
 * statement, so two concurrent issuance requests for the same
 * (member_type, year) can never read-then-write the same sequence value —
 * Postgres serializes the row-level update. Numbers are never skipped,
 * duplicated, or reused.
 */
export async function allocateIdentityNumber(
  tx: Tx,
  memberType: "employee" | "intern" | "contractor",
  year: number
): Promise<string> {
  const result = await tx.execute(sql`
    INSERT INTO identity_counters (member_type, year, last_sequence)
    VALUES (${memberType}, ${year}, 1)
    ON CONFLICT (member_type, year)
    DO UPDATE SET last_sequence = identity_counters.last_sequence + 1
    RETURNING last_sequence;
  `);

  const row = result.rows[0] as unknown as { last_sequence: number };
  const seq = row.last_sequence;
  const padded = String(seq).padStart(3, "0");
  return `${PREFIX[memberType]}-${year}-${padded}`;
}
