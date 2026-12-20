import { eq } from "drizzle-orm";
import { db } from "../../db/client";
import { identityCards, cardIssuances, members } from "../../db/schema";
import { allocateIdentityNumber } from "../../db/numbering";
import { generateVerificationToken, logAction } from "./audit";
import { HttpError } from "./guards";

const CARD_VALIDITY_DAYS = 365;

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Issues a brand-new identity card for a member who doesn't have one yet.
 * Allocates the permanent identity number and the first card_issuances row
 * inside a single transaction — if anything fails, the counter increment
 * rolls back too, so numbers are never "burned" on a failed issuance.
 */
export async function issueCard(memberId: string, actor: { id: string; name: string }) {
  return db.transaction(async (tx) => {
    const [member] = await tx.select().from(members).where(eq(members.id, memberId));
    if (!member) throw new HttpError(404, "Member not found.");

    const [existing] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (existing) throw new HttpError(409, "This member already has an identity card. Use renew instead.");

    const year = new Date().getFullYear();
    const identityNumber = await allocateIdentityNumber(tx, member.memberType, year);

    const [card] = await tx
      .insert(identityCards)
      .values({
        memberId,
        identityNumber,
        memberTypeAtIssuance: member.memberType,
        status: "active",
      })
      .returning();

    const [issuance] = await tx
      .insert(cardIssuances)
      .values({
        identityCardId: card.id,
        expiresAt: addDays(new Date(), CARD_VALIDITY_DAYS),
        status: "active",
        previousIssuanceId: null,
        verificationToken: generateVerificationToken(),
        tokenActive: true,
      })
      .returning();

    await tx.update(identityCards).set({ currentIssuanceId: issuance.id }).where(eq(identityCards.id, card.id));

    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: "Issued identity card",
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: `${identityNumber} · ${member.fullName}`,
    });

    return { ...card, currentIssuanceId: issuance.id, status: "active" as const };
  });
}

/**
 * Renews a card: keeps the permanent identity number, deactivates the
 * current QR token, creates a new issuance linked via previousIssuanceId,
 * and preserves the old issuance row untouched for history.
 */
export async function renewCard(memberId: string, actor: { id: string; name: string }) {
  return db.transaction(async (tx) => {
    const [card] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (!card) throw new HttpError(404, "No identity card found for this member.");
    if (!card.currentIssuanceId) throw new HttpError(409, "Card has no current issuance to renew from.");

    await tx
      .update(cardIssuances)
      .set({ tokenActive: false })
      .where(eq(cardIssuances.id, card.currentIssuanceId));

    const [issuance] = await tx
      .insert(cardIssuances)
      .values({
        identityCardId: card.id,
        expiresAt: addDays(new Date(), CARD_VALIDITY_DAYS),
        status: "active",
        previousIssuanceId: card.currentIssuanceId,
        verificationToken: generateVerificationToken(),
        tokenActive: true,
      })
      .returning();

    const [updated] = await tx
      .update(identityCards)
      .set({ currentIssuanceId: issuance.id, status: "active" })
      .where(eq(identityCards.id, card.id))
      .returning();

    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: "Renewed identity card",
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: card.identityNumber,
    });

    return updated;
  });
}

const STATUS_ACTION_LABEL: Record<"suspended" | "active" | "revoked", string> = {
  suspended: "Suspended identity card",
  active: "Reactivated identity card",
  revoked: "Revoked identity card",
};

export async function setCardStatus(
  memberId: string,
  status: "suspended" | "active" | "revoked",
  actor: { id: string; name: string }
) {
  return db.transaction(async (tx) => {
    const [card] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (!card) throw new HttpError(404, "No identity card found for this member.");
    if (card.status === "revoked") {
      throw new HttpError(409, "This identity card has been revoked and cannot be changed further.");
    }

    const [updated] = await tx
      .update(identityCards)
      .set({ status })
      .where(eq(identityCards.id, card.id))
      .returning();

    if (card.currentIssuanceId) {
      await tx.update(cardIssuances).set({ status }).where(eq(cardIssuances.id, card.currentIssuanceId));
      if (status === "revoked") {
        await tx
          .update(cardIssuances)
          .set({ tokenActive: false })
          .where(eq(cardIssuances.id, card.currentIssuanceId));
      }
    }

    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: STATUS_ACTION_LABEL[status],
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: card.identityNumber,
    });

    return updated;
  });
}
