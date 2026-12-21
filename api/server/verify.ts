import { eq } from "drizzle-orm";
import { db } from "../../db/client";
import { cardIssuances, identityCards, members, departments } from "../../db/schema";

export type PublicCardStatus = "active" | "suspended" | "expired" | "revoked";

function effectiveStatus(status: PublicCardStatus, expiresAt: Date): PublicCardStatus {
  if (status === "active" && expiresAt.getTime() < Date.now()) return "expired";
  return status;
}

/**
 * Public, read-only lookup used by GET /api/verify/:token. Returns ONLY the
 * approved public projection — never email, auth_user_id, internal ids, or
 * audit history. An unknown or inactive token returns null (caller renders
 * the generic "invalid" state), so there's no distinguishable response
 * between "token never existed" and "token was deactivated".
 */
export async function lookupByToken(token: string) {
  const [row] = await db
    .select({
      identityNumber: identityCards.identityNumber,
      cardStatus: identityCards.status,
      expiresAt: cardIssuances.expiresAt,
      tokenActive: cardIssuances.tokenActive,
      fullName: members.fullName,
      title: members.title,
      memberType: members.memberType,
      avatarType: members.avatarType,
      avatarKey: members.avatarKey,
      departmentName: departments.name,
    })
    .from(cardIssuances)
    .innerJoin(identityCards, eq(cardIssuances.identityCardId, identityCards.id))
    .innerJoin(members, eq(identityCards.memberId, members.id))
    .leftJoin(departments, eq(members.departmentId, departments.id))
    .where(eq(cardIssuances.verificationToken, token));

  if (!row || !row.tokenActive) return null;

  return {
    name: row.fullName,
    title: row.title,
    department: row.departmentName ?? null,
    memberType: row.memberType,
    avatarType: row.avatarType,
    avatarKey: row.avatarKey,
    identityNumber: row.identityNumber,
    status: effectiveStatus(row.cardStatus, row.expiresAt),
  };
}
