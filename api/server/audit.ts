import { randomBytes } from "node:crypto";
import type { AnyDb } from "../../db/client";
import { auditLogs } from "../../db/schema";

export async function logAction(
  tx: AnyDb,
  params: {
    actorUserId: string | null;
    actorName: string;
    action: string;
    targetTable?: string;
    targetId?: string;
    targetLabel?: string;
    metadata?: Record<string, unknown>;
  }
) {
  await tx.insert(auditLogs).values({
    actorUserId: params.actorUserId,
    actorName: params.actorName,
    action: params.action,
    targetTable: params.targetTable,
    targetId: params.targetId,
    targetLabel: params.targetLabel,
    metadata: params.metadata,
  });
}

export function generateVerificationToken() {
  return `tok_${randomBytes(16).toString("hex")}`;
}
