/**
 * One-time local seed script — mirrors the Phase 1 sample data
 * (src/data/sample.ts) so the Phase 1 UI keeps working unchanged once
 * pointed at a real database.
 *
 * Usage:
 *   DATABASE_URL=postgres://... npx tsx db/seed.ts
 *
 * Safe to re-run against an empty database only — it does not upsert.
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./client";
import { departments, roles, members, identityCards, cardIssuances, companySettings } from "./schema";
import { allocateIdentityNumber } from "./numbering";
import { generateVerificationToken } from "../server-lib/audit";

async function main() {
  console.log("Seeding company settings...");
  await db.insert(companySettings).values({ id: 1 }).onConflictDoNothing();

  console.log("Seeding departments & roles...");
  const [exec] = await db.insert(departments).values({ name: "Executive" }).returning();
  const [eng] = await db.insert(departments).values({ name: "Engineering" }).returning();
  const [design] = await db.insert(departments).values({ name: "Design" }).returning();
  const [ops] = await db.insert(departments).values({ name: "Operations" }).returning();

  const [founderRole] = await db.insert(roles).values({ name: "Founder & CEO", departmentId: exec.id }).returning();
  const [sweRole] = await db.insert(roles).values({ name: "Software Engineer", departmentId: eng.id }).returning();
  const [swesrRole] = await db
    .insert(roles)
    .values({ name: "Senior Software Engineer", departmentId: eng.id })
    .returning();
  const [designerRole] = await db.insert(roles).values({ name: "Product Designer", departmentId: design.id }).returning();
  const [internRole] = await db.insert(roles).values({ name: "Engineering Intern", departmentId: eng.id }).returning();
  const [opsRole] = await db.insert(roles).values({ name: "Operations Associate", departmentId: ops.id }).returning();

  console.log("Seeding members + identity cards...");
  const seedMembers = [
    { fullName: "Samuel Reyes", title: "Founder & CEO", memberType: "employee" as const, departmentId: exec.id, roleId: founderRole.id, email: "sam@samtechbuilds.com", gender: "male" as const, avatarKey: "male-01" },
    { fullName: "Priya Natarajan", title: "Senior Software Engineer", memberType: "employee" as const, departmentId: eng.id, roleId: swesrRole.id, email: "priya@samtechbuilds.com", gender: "female" as const, avatarKey: "female-01" },
    { fullName: "Daniel Osei", title: "Product Designer", memberType: "employee" as const, departmentId: design.id, roleId: designerRole.id, email: "daniel@samtechbuilds.com", gender: "male" as const, avatarKey: "male-02" },
    { fullName: "Lena Hoffmann", title: "Operations Associate", memberType: "employee" as const, departmentId: ops.id, roleId: opsRole.id, email: "lena@samtechbuilds.com", gender: "female" as const, avatarKey: "female-02" },
    { fullName: "Marcus Webb", title: "Software Engineer", memberType: "employee" as const, departmentId: eng.id, roleId: sweRole.id, email: "marcus@samtechbuilds.com", gender: "male" as const, avatarKey: "male-03" },
    { fullName: "Ava Chen", title: "Engineering Intern", memberType: "intern" as const, departmentId: eng.id, roleId: internRole.id, email: "ava@samtechbuilds.com", gender: "female" as const, avatarKey: "female-03" },
  ];

  for (const m of seedMembers) {
    const [member] = await db
      .insert(members)
      .values({ ...m, avatarType: "illustrated" })
      .returning();

    await db.transaction(async (tx) => {
      const year = new Date().getFullYear();
      const identityNumber = await allocateIdentityNumber(tx, member.memberType, year);
      const [card] = await tx
        .insert(identityCards)
        .values({ memberId: member.id, identityNumber, memberTypeAtIssuance: member.memberType, status: "active" })
        .returning();
      const [issuance] = await tx
        .insert(cardIssuances)
        .values({
          identityCardId: card.id,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: "active",
          verificationToken: generateVerificationToken(),
        })
        .returning();
      await tx.update(identityCards).set({ currentIssuanceId: issuance.id }).where(eq(identityCards.id, card.id));
    });
    console.log(`  issued card for ${member.fullName}`);
  }

  console.log("Done. Note: no login accounts were created — use the admin API (POST /api/members with provisionLogin: true) to add members with access going forward, or wire up an admin account manually via Better Auth's sign-up endpoint and set its role to 'admin' in the user table.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
