import { randomBytes } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { auth } from "../../lib/auth";
import { db } from "../../db/client";
import { members, user } from "../../db/schema";
import { logAction } from "./audit";
import { HttpError } from "./guards";

function generateTempPassword() {
  return randomBytes(9).toString("base64url"); // 12 chars, URL-safe
}

/**
 * Creates the member profile row AND, if requested, a Better Auth login for
 * them — as two distinct identities linked by members.authUserId, exactly
 * as approved: the auth user id and the member record id are never assumed
 * interchangeable.
 *
 * Uses auth.api.signUpEmail (the in-process function), not the public
 * POST /api/auth/sign-up/email route — that route is blocked for external
 * callers in api/app.ts. This is the only place account creation happens.
 */
export async function createMemberWithLogin(
  input: {
    fullName: string;
    title: string;
    email: string;
    memberType: "employee" | "intern" | "contractor";
    departmentId?: string | null;
    roleId?: string | null;
    gender: "male" | "female";
    avatarType: "illustrated" | "photo";
    avatarKey: string;
  },
  provisionLogin: boolean,
  actor: { id: string; name: string }
) {
  const [existing] = await db.select().from(members).where(eq(members.email, input.email));
  if (existing) throw new HttpError(409, "A member with this email already exists.");

  let authUserId: string | null = null;
  let tempPassword: string | null = null;

  if (provisionLogin) {
    // If a login already exists for this email (e.g. an admin bootstrapped
    // via db/bootstrap-admin.ts before their member profile existed), link
    // this new member record to that existing account instead of creating a
    // second one — preserving whatever role it already has (admin included)
    // rather than forcing it back to 'member'.
    const [existingUser] = await db.select().from(user).where(eq(user.email, input.email));
    if (existingUser) {
      authUserId = existingUser.id;
    } else {
      tempPassword = generateTempPassword();
      const signUpResult = await auth.api.signUpEmail({
        body: { name: input.fullName, email: input.email, password: tempPassword },
      });
      authUserId = signUpResult.user.id;

      // Mark verified and set role server-side — the client can never set
      // `role` itself (see lib/auth.ts: additionalFields.role.input = false).
      await db.execute(sql`
        UPDATE "user" SET role = 'member', email_verified = true WHERE id = ${authUserId}
      `);
    }
  }

  const [member] = await db
    .insert(members)
    .values({
      authUserId,
      memberType: input.memberType,
      fullName: input.fullName,
      title: input.title,
      departmentId: input.departmentId ?? null,
      roleId: input.roleId ?? null,
      email: input.email,
      gender: input.gender,
      avatarType: input.avatarType,
      avatarKey: input.avatarKey,
    })
    .returning();

  await logAction(db, {
    actorUserId: actor.id,
    actorName: actor.name,
    action: provisionLogin ? "Created member profile with login access" : "Created member profile",
    targetTable: "members",
    targetId: member.id,
    targetLabel: member.fullName,
  });

  return { member, tempPassword };
}
