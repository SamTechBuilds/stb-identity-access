import { Hono } from "hono";
import { cors } from "hono/cors";
import { eq, desc } from "drizzle-orm";
import { auth } from "../lib/auth";
import { db } from "../db/client";
import { members, departments, roles, identityCards, cardIssuances, auditLogs, companySettings } from "../db/schema";
import { requireAdmin, requireAuth, HttpError } from "./_lib/guards";
import { issueCard, renewCard, setCardStatus } from "./_lib/cards";
import { lookupByToken } from "./_lib/verify";
import { createMemberWithLogin } from "./_lib/provision";
import { createSignedUploadParams } from "../lib/cloudinary";

export const app = new Hono().basePath("/api");

app.use(
  "*",
  cors({
    origin: process.env.BETTER_AUTH_URL ?? "https://identity.samtechbuilds.com",
    credentials: true,
  })
);

app.onError((err, c) => {
  if (err instanceof HttpError) return c.json({ error: err.message }, err.status);
  console.error(err);
  return c.json({ error: "Internal server error." }, 500);
});

// ---------------------------------------------------------------------------
// Auth — Better Auth owns everything under /api/auth/*.
// Public sign-up is intentionally blocked: only createMemberWithLogin
// (admin-only, see POST /api/members) may create an account, by calling
// auth.api.signUpEmail in-process rather than this HTTP route.
// ---------------------------------------------------------------------------
app.on(["POST"], "/auth/sign-up/email", (c) =>
  c.json({ error: "Public sign-up is disabled. Accounts are provisioned by an administrator." }, 403)
);
app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));

// ---------------------------------------------------------------------------
// Public verification — no auth required, sanitized projection only.
// ---------------------------------------------------------------------------
app.get("/verify/:token", async (c) => {
  const result = await lookupByToken(c.req.param("token"));
  if (!result) return c.json({ status: "invalid" }, 200);
  return c.json(result);
});

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------
app.get("/departments", async (c) => {
  await requireAuth(c);
  return c.json(await db.select().from(departments));
});

app.get("/roles", async (c) => {
  await requireAuth(c);
  return c.json(await db.select().from(roles));
});

interface DepartmentBody {
  name: string;
}

app.post("/departments", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<DepartmentBody>();
  if (!body.name?.trim()) throw new HttpError(400, "Department name is required.");
  const [created] = await db.insert(departments).values({ name: body.name.trim() }).returning();
  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Created department",
    targetTable: "departments",
    targetId: created.id,
    targetLabel: created.name,
  });
  return c.json(created, 201);
});

app.patch("/departments/:id", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<DepartmentBody>();
  if (!body.name?.trim()) throw new HttpError(400, "Department name is required.");
  const [updated] = await db
    .update(departments)
    .set({ name: body.name.trim() })
    .where(eq(departments.id, c.req.param("id")))
    .returning();
  if (!updated) throw new HttpError(404, "Department not found.");
  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Renamed department",
    targetTable: "departments",
    targetId: updated.id,
    targetLabel: updated.name,
  });
  return c.json(updated);
});

interface RoleBody {
  name: string;
  departmentId?: string | null;
}

app.post("/roles", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<RoleBody>();
  if (!body.name?.trim()) throw new HttpError(400, "Role name is required.");
  const [created] = await db
    .insert(roles)
    .values({ name: body.name.trim(), departmentId: body.departmentId ?? null })
    .returning();
  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Created role",
    targetTable: "roles",
    targetId: created.id,
    targetLabel: created.name,
  });
  return c.json(created, 201);
});

app.patch("/roles/:id", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<RoleBody>();
  if (!body.name?.trim()) throw new HttpError(400, "Role name is required.");
  const [updated] = await db
    .update(roles)
    .set({ name: body.name.trim(), departmentId: body.departmentId ?? null })
    .where(eq(roles.id, c.req.param("id")))
    .returning();
  if (!updated) throw new HttpError(404, "Role not found.");
  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Updated role",
    targetTable: "roles",
    targetId: updated.id,
    targetLabel: updated.name,
  });
  return c.json(updated);
});

// ---------------------------------------------------------------------------
// Members (admin)
// ---------------------------------------------------------------------------
app.get("/members", async (c) => {
  await requireAdmin(c);
  const rows = await db
    .select({
      member: members,
      card: identityCards,
    })
    .from(members)
    .leftJoin(identityCards, eq(identityCards.memberId, members.id));
  return c.json(rows);
});

interface CreateMemberBody {
  fullName: string;
  title: string;
  email: string;
  memberType: "employee" | "intern" | "contractor";
  departmentId?: string | null;
  roleId?: string | null;
  gender: "male" | "female";
  avatarType: "illustrated" | "photo";
  avatarKey: string;
  provisionLogin?: boolean;
}

app.post("/members", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<CreateMemberBody>();
  const { member, tempPassword } = await createMemberWithLogin(
    body,
    Boolean(body.provisionLogin),
    { id: session.user.id, name: session.user.name }
  );
  return c.json({ member, tempPassword }, 201);
});

app.get("/members/:id", async (c) => {
  await requireAdmin(c);
  const [member] = await db.select().from(members).where(eq(members.id, c.req.param("id")));
  if (!member) throw new HttpError(404, "Member not found.");
  const [card] = await db.select().from(identityCards).where(eq(identityCards.memberId, member.id));
  let issuance = null;
  let history: (typeof cardIssuances.$inferSelect)[] = [];
  if (card) {
    history = await db
      .select()
      .from(cardIssuances)
      .where(eq(cardIssuances.identityCardId, card.id))
      .orderBy(desc(cardIssuances.issuedAt));
    issuance = history.find((h) => h.id === card.currentIssuanceId) ?? null;
  }
  return c.json({ member, card, issuance, history });
});

interface UpdateMemberBody {
  fullName: string;
  title: string;
  departmentId?: string | null;
  roleId?: string | null;
  employmentStatus: "active" | "inactive";
  avatarType: "illustrated" | "photo";
  avatarKey: string;
}

app.patch("/members/:id", async (c) => {
  const session = await requireAdmin(c);
  const body = await c.req.json<UpdateMemberBody>();
  const [updated] = await db
    .update(members)
    .set({
      fullName: body.fullName,
      title: body.title,
      departmentId: body.departmentId ?? null,
      roleId: body.roleId ?? null,
      employmentStatus: body.employmentStatus,
      avatarType: body.avatarType,
      avatarKey: body.avatarKey,
      updatedAt: new Date(),
    })
    .where(eq(members.id, c.req.param("id")))
    .returning();
  if (!updated) throw new HttpError(404, "Member not found.");

  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Updated member profile",
    targetTable: "members",
    targetId: updated.id,
    targetLabel: updated.fullName,
  });

  return c.json(updated);
});

app.delete("/members/:id", async (c) => {
  const session = await requireAdmin(c);
  const [existing] = await db.select().from(members).where(eq(members.id, c.req.param("id")));
  if (!existing) throw new HttpError(404, "Member not found.");

  // Deletes the member's identity_cards / card_issuances rows via cascade
  // (see db/schema.ts). The linked login account (user/session/account), if
  // any, is left intact — auth identity and member profile are decoupled by
  // design, so removing a profile never deletes someone's ability to sign in.
  await db.delete(members).where(eq(members.id, existing.id));

  await db.insert(auditLogs).values({
    actorUserId: session.user.id,
    actorName: session.user.name,
    action: "Deleted member profile",
    targetTable: "members",
    targetId: existing.id,
    targetLabel: existing.fullName,
  });

  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Card issuance / lifecycle (admin)
// ---------------------------------------------------------------------------
app.post("/members/:id/card", async (c) => {
  const session = await requireAdmin(c);
  const card = await issueCard(c.req.param("id"), { id: session.user.id, name: session.user.name });
  return c.json(card, 201);
});

app.post("/members/:id/card/renew", async (c) => {
  const session = await requireAdmin(c);
  const card = await renewCard(c.req.param("id"), { id: session.user.id, name: session.user.name });
  return c.json(card);
});

for (const action of ["suspend", "reactivate", "revoke"] as const) {
  const status = action === "suspend" ? "suspended" : action === "reactivate" ? "active" : "revoked";
  app.post(`/members/:id/card/${action}`, async (c) => {
    const session = await requireAdmin(c);
    const card = await setCardStatus(c.req.param("id"), status, {
      id: session.user.id,
      name: session.user.name,
    });
    return c.json(card);
  });
}

// ---------------------------------------------------------------------------
// Member self-service ("/me")
// ---------------------------------------------------------------------------
app.get("/me", async (c) => {
  const session = await requireAuth(c);
  const [member] = await db
    .select()
    .from(members)
    .where(eq(members.authUserId, session.user.id));
  if (!member) throw new HttpError(404, "No member profile is linked to this account.");
  return c.json(member);
});

app.get("/me/card", async (c) => {
  const session = await requireAuth(c);
  const [member] = await db.select().from(members).where(eq(members.authUserId, session.user.id));
  if (!member) throw new HttpError(404, "No member profile is linked to this account.");
  const [card] = await db.select().from(identityCards).where(eq(identityCards.memberId, member.id));
  if (!card) return c.json({ card: null, issuance: null });
  const [issuance] = await db
    .select()
    .from(cardIssuances)
    .where(eq(cardIssuances.id, card.currentIssuanceId ?? ""));
  return c.json({ card, issuance: issuance ?? null });
});

// ---------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------
app.post("/uploads/avatar-sign", async (c) => {
  const session = await requireAuth(c);
  const { memberId } = await c.req.json<{ memberId: string }>();
  if (session.user.role !== "admin") {
    const [member] = await db.select().from(members).where(eq(members.authUserId, session.user.id));
    if (!member || member.id !== memberId) {
      throw new HttpError(403, "You may only upload a photo for your own profile.");
    }
  }
  return c.json(createSignedUploadParams(`member-${memberId}-${Date.now()}`));
});

// ---------------------------------------------------------------------------
// Audit logs (admin)
// ---------------------------------------------------------------------------
app.get("/audit-logs", async (c) => {
  await requireAdmin(c);
  const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200);
  return c.json(rows);
});

// ---------------------------------------------------------------------------
// Company settings
// ---------------------------------------------------------------------------
app.get("/settings", async (c) => {
  await requireAuth(c);
  const [settings] = await db.select().from(companySettings);
  return c.json(settings ?? null);
});

interface CompanySettingsBody {
  brandName?: string;
  tagline?: string;
  domain?: string;
  logoUrl?: string | null;
}

app.patch("/settings", async (c) => {
  await requireAdmin(c);
  const body = await c.req.json<CompanySettingsBody>();
  const [updated] = await db
    .insert(companySettings)
    .values({ id: 1, brandName: body.brandName ?? "Sam Tech Builds", tagline: body.tagline ?? "", domain: body.domain ?? "", logoUrl: body.logoUrl })
    .onConflictDoUpdate({ target: companySettings.id, set: body })
    .returning();
  return c.json(updated);
});

