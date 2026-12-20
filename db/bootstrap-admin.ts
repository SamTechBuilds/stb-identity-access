/**
 * One-time bootstrap for the very first admin account.
 *
 * There is no public sign-up (by design — see lib/auth.ts and api/app.ts),
 * so the first admin can't be created through the API like every other
 * member. This script creates exactly one Better Auth account, promotes it
 * to role='admin', and links it to a matching `members` row (creating one
 * if it doesn't already exist) — all server-side, using env vars only.
 *
 * Usage:
 *   DATABASE_URL=... BETTER_AUTH_SECRET=... \
 *     npx tsx db/bootstrap-admin.ts "Samuel Reyes" sam@samtechbuilds.com
 *
 * Prompts for a password interactively (never pass it as an argument —
 * it would end up in your shell history).
 */
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { eq, sql } from "drizzle-orm";
import { db } from "./client";
import { members } from "./schema";
import { auth } from "../lib/auth";

async function promptPassword(): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const password = await rl.question("Temporary password for this admin (min 10 chars): ");
  rl.close();
  if (password.length < 10) throw new Error("Password must be at least 10 characters.");
  return password;
}

async function main() {
  const [name, email] = process.argv.slice(2);
  if (!name || !email) {
    console.error('Usage: npx tsx db/bootstrap-admin.ts "Full Name" email@samtechbuilds.com');
    process.exit(1);
  }

  const password = await promptPassword();

  const { user } = await auth.api.signUpEmail({ body: { name, email, password } });

  await db.execute(sql`
    UPDATE "user" SET role = 'admin', email_verified = true WHERE id = ${user.id}
  `);

  const [existingMember] = await db.select().from(members).where(eq(members.email, email));
  if (existingMember) {
    await db.update(members).set({ authUserId: user.id }).where(eq(members.id, existingMember.id));
    console.log(`Linked existing member "${existingMember.fullName}" to the new admin login.`);
  } else {
    console.log(
      `No matching members row for ${email} — create one from the admin console after your first sign-in, or insert one manually and set authUserId = '${user.id}'.`
    );
  }

  console.log(`\nDone. Sign in at /login with ${email} and the password you entered.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
