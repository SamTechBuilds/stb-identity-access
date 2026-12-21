var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server-lib/app.ts
import { Hono } from "hono";
import { cors } from "hono/cors";
import { eq as eq4, desc } from "drizzle-orm";

// lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

// db/client.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";

// db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  account: () => account,
  auditLogs: () => auditLogs,
  avatarTypeEnum: () => avatarTypeEnum,
  cardIssuances: () => cardIssuances,
  cardIssuancesRelations: () => cardIssuancesRelations,
  cardStatusEnum: () => cardStatusEnum,
  companySettings: () => companySettings,
  departments: () => departments,
  employmentStatusEnum: () => employmentStatusEnum,
  genderEnum: () => genderEnum,
  identityCards: () => identityCards,
  identityCardsRelations: () => identityCardsRelations,
  identityCounters: () => identityCounters,
  memberTypeEnum: () => memberTypeEnum,
  members: () => members,
  membersRelations: () => membersRelations,
  roles: () => roles,
  rolesRelations: () => rolesRelations,
  session: () => session,
  user: () => user,
  verification: () => verification
});
import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
  primaryKey,
  jsonb
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
var user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // STB-specific: role drives authorization in every protected API route.
  role: text("role").notNull().default("member"),
  // 'admin' | 'member'
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  password: text("password"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var memberTypeEnum = pgEnum("member_type", ["employee", "intern", "contractor"]);
var genderEnum = pgEnum("gender", ["male", "female"]);
var avatarTypeEnum = pgEnum("avatar_type", ["illustrated", "photo"]);
var employmentStatusEnum = pgEnum("employment_status", ["active", "inactive"]);
var cardStatusEnum = pgEnum("card_status", ["active", "suspended", "expired", "revoked"]);
var departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  authUserId: text("auth_user_id").references(() => user.id, { onDelete: "set null" }).unique(),
  memberType: memberTypeEnum("member_type").notNull(),
  fullName: text("full_name").notNull(),
  title: text("title").notNull(),
  departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
  roleId: uuid("role_id").references(() => roles.id, { onDelete: "set null" }),
  email: text("email").notNull().unique(),
  gender: genderEnum("gender").notNull(),
  avatarType: avatarTypeEnum("avatar_type").notNull().default("illustrated"),
  avatarKey: text("avatar_key").notNull(),
  // illustrated variant id, or Cloudinary public_id
  employmentStatus: employmentStatusEnum("employment_status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
var identityCounters = pgTable(
  "identity_counters",
  {
    memberType: memberTypeEnum("member_type").notNull(),
    year: integer("year").notNull(),
    lastSequence: integer("last_sequence").notNull().default(0)
  },
  (t) => ({
    pk: primaryKey({ columns: [t.memberType, t.year] })
  })
);
var identityCards = pgTable("identity_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  memberId: uuid("member_id").notNull().references(() => members.id, { onDelete: "cascade" }).unique(),
  identityNumber: text("identity_number").notNull().unique(),
  memberTypeAtIssuance: memberTypeEnum("member_type_at_issuance").notNull(),
  originalIssuedAt: timestamp("original_issued_at").notNull().defaultNow(),
  status: cardStatusEnum("status").notNull().default("active"),
  currentIssuanceId: uuid("current_issuance_id")
});
var cardIssuances = pgTable("card_issuances", {
  id: uuid("id").primaryKey().defaultRandom(),
  identityCardId: uuid("identity_card_id").notNull().references(() => identityCards.id, { onDelete: "cascade" }),
  issuedAt: timestamp("issued_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  status: cardStatusEnum("status").notNull().default("active"),
  previousIssuanceId: uuid("previous_issuance_id"),
  verificationToken: text("verification_token").notNull().unique(),
  tokenActive: boolean("token_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
  actorName: text("actor_name").notNull(),
  action: text("action").notNull(),
  targetTable: text("target_table"),
  targetId: text("target_id"),
  targetLabel: text("target_label"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var companySettings = pgTable("company_settings", {
  id: integer("id").primaryKey().default(1),
  brandName: text("brand_name").notNull().default("Sam Tech Builds"),
  tagline: text("tagline").notNull().default("One Identity. One Team. One Standard."),
  domain: text("domain").notNull().default("identity.samtechbuilds.com"),
  logoUrl: text("logo_url")
});
var membersRelations = relations(members, ({ one }) => ({
  department: one(departments, { fields: [members.departmentId], references: [departments.id] }),
  role: one(roles, { fields: [members.roleId], references: [roles.id] }),
  identityCard: one(identityCards, { fields: [members.id], references: [identityCards.memberId] })
}));
var identityCardsRelations = relations(identityCards, ({ one, many }) => ({
  member: one(members, { fields: [identityCards.memberId], references: [members.id] }),
  issuances: many(cardIssuances)
}));
var cardIssuancesRelations = relations(cardIssuances, ({ one }) => ({
  card: one(identityCards, { fields: [cardIssuances.identityCardId], references: [identityCards.id] })
}));
var rolesRelations = relations(roles, ({ one }) => ({
  department: one(departments, { fields: [roles.departmentId], references: [departments.id] })
}));

// db/client.ts
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to your Vercel/local environment.");
}
neonConfig.webSocketConstructor = ws;
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle(pool, { schema: schema_exports });

// lib/auth.ts
var auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification
    }
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "https://identity.samtechbuilds.com",
  // Any origin a request can legitimately come from: the canonical custom
  // domain, the stable Vercel alias, every per-deployment preview URL
  // (*.vercel.app), and localhost for local dev. BETTER_AUTH_URL only sets
  // the single canonical baseURL used for links/callbacks — it does NOT by
  // itself allow sign-in from other URLs, so every origin that should work
  // must be listed here too.
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? "https://identity.samtechbuilds.com",
    "https://identity.samtechbuilds.com",
    "https://stb-identity-access.vercel.app",
    "https://*.vercel.app",
    "http://localhost:5173"
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "member",
        input: false
        // never settable by the client — admin-only, server-side
      }
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    // 7 days
    updateAge: 60 * 60 * 24
    // refresh once a day
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production"
  }
});

// server-lib/guards.ts
async function getSession(c) {
  return auth.api.getSession({ headers: c.req.raw.headers });
}
var HttpError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
  status;
};
async function requireAuth(c) {
  const session2 = await getSession(c);
  if (!session2) throw new HttpError(401, "Sign in required.");
  return session2;
}
async function requireAdmin(c) {
  const session2 = await requireAuth(c);
  if (session2.user.role !== "admin") throw new HttpError(403, "Admin access required.");
  return session2;
}

// server-lib/cards.ts
import { eq } from "drizzle-orm";

// db/numbering.ts
import { sql } from "drizzle-orm";
var PREFIX = {
  employee: "STB",
  intern: "STB-INT",
  contractor: "STB-CON"
};
async function allocateIdentityNumber(tx, memberType, year) {
  const result = await tx.execute(sql`
    INSERT INTO identity_counters (member_type, year, last_sequence)
    VALUES (${memberType}, ${year}, 1)
    ON CONFLICT (member_type, year)
    DO UPDATE SET last_sequence = identity_counters.last_sequence + 1
    RETURNING last_sequence;
  `);
  const row = result.rows[0];
  const seq = row.last_sequence;
  const padded = String(seq).padStart(3, "0");
  return `${PREFIX[memberType]}-${year}-${padded}`;
}

// server-lib/audit.ts
import { randomBytes } from "node:crypto";
async function logAction(tx, params) {
  await tx.insert(auditLogs).values({
    actorUserId: params.actorUserId,
    actorName: params.actorName,
    action: params.action,
    targetTable: params.targetTable,
    targetId: params.targetId,
    targetLabel: params.targetLabel,
    metadata: params.metadata
  });
}
function generateVerificationToken() {
  return `tok_${randomBytes(16).toString("hex")}`;
}

// server-lib/cards.ts
var CARD_VALIDITY_DAYS = 365;
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}
async function issueCard(memberId, actor) {
  return db.transaction(async (tx) => {
    const [member] = await tx.select().from(members).where(eq(members.id, memberId));
    if (!member) throw new HttpError(404, "Member not found.");
    const [existing] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (existing) throw new HttpError(409, "This member already has an identity card. Use renew instead.");
    const year = (/* @__PURE__ */ new Date()).getFullYear();
    const identityNumber = await allocateIdentityNumber(tx, member.memberType, year);
    const [card] = await tx.insert(identityCards).values({
      memberId,
      identityNumber,
      memberTypeAtIssuance: member.memberType,
      status: "active"
    }).returning();
    const [issuance] = await tx.insert(cardIssuances).values({
      identityCardId: card.id,
      expiresAt: addDays(/* @__PURE__ */ new Date(), CARD_VALIDITY_DAYS),
      status: "active",
      previousIssuanceId: null,
      verificationToken: generateVerificationToken(),
      tokenActive: true
    }).returning();
    await tx.update(identityCards).set({ currentIssuanceId: issuance.id }).where(eq(identityCards.id, card.id));
    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: "Issued identity card",
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: `${identityNumber} \xB7 ${member.fullName}`
    });
    return { ...card, currentIssuanceId: issuance.id, status: "active" };
  });
}
async function renewCard(memberId, actor) {
  return db.transaction(async (tx) => {
    const [card] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (!card) throw new HttpError(404, "No identity card found for this member.");
    if (!card.currentIssuanceId) throw new HttpError(409, "Card has no current issuance to renew from.");
    await tx.update(cardIssuances).set({ tokenActive: false }).where(eq(cardIssuances.id, card.currentIssuanceId));
    const [issuance] = await tx.insert(cardIssuances).values({
      identityCardId: card.id,
      expiresAt: addDays(/* @__PURE__ */ new Date(), CARD_VALIDITY_DAYS),
      status: "active",
      previousIssuanceId: card.currentIssuanceId,
      verificationToken: generateVerificationToken(),
      tokenActive: true
    }).returning();
    const [updated] = await tx.update(identityCards).set({ currentIssuanceId: issuance.id, status: "active" }).where(eq(identityCards.id, card.id)).returning();
    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: "Renewed identity card",
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: card.identityNumber
    });
    return updated;
  });
}
var STATUS_ACTION_LABEL = {
  suspended: "Suspended identity card",
  active: "Reactivated identity card",
  revoked: "Revoked identity card"
};
async function setCardStatus(memberId, status, actor) {
  return db.transaction(async (tx) => {
    const [card] = await tx.select().from(identityCards).where(eq(identityCards.memberId, memberId));
    if (!card) throw new HttpError(404, "No identity card found for this member.");
    if (card.status === "revoked") {
      throw new HttpError(409, "This identity card has been revoked and cannot be changed further.");
    }
    const [updated] = await tx.update(identityCards).set({ status }).where(eq(identityCards.id, card.id)).returning();
    if (card.currentIssuanceId) {
      await tx.update(cardIssuances).set({ status }).where(eq(cardIssuances.id, card.currentIssuanceId));
      if (status === "revoked") {
        await tx.update(cardIssuances).set({ tokenActive: false }).where(eq(cardIssuances.id, card.currentIssuanceId));
      }
    }
    await logAction(tx, {
      actorUserId: actor.id,
      actorName: actor.name,
      action: STATUS_ACTION_LABEL[status],
      targetTable: "identity_cards",
      targetId: card.id,
      targetLabel: card.identityNumber
    });
    return updated;
  });
}

// server-lib/verify.ts
import { eq as eq2 } from "drizzle-orm";
function effectiveStatus(status, expiresAt) {
  if (status === "active" && expiresAt.getTime() < Date.now()) return "expired";
  return status;
}
async function lookupByToken(token) {
  const [row] = await db.select({
    identityNumber: identityCards.identityNumber,
    cardStatus: identityCards.status,
    expiresAt: cardIssuances.expiresAt,
    tokenActive: cardIssuances.tokenActive,
    fullName: members.fullName,
    title: members.title,
    memberType: members.memberType,
    avatarType: members.avatarType,
    avatarKey: members.avatarKey,
    departmentName: departments.name
  }).from(cardIssuances).innerJoin(identityCards, eq2(cardIssuances.identityCardId, identityCards.id)).innerJoin(members, eq2(identityCards.memberId, members.id)).leftJoin(departments, eq2(members.departmentId, departments.id)).where(eq2(cardIssuances.verificationToken, token));
  if (!row || !row.tokenActive) return null;
  return {
    name: row.fullName,
    title: row.title,
    department: row.departmentName ?? null,
    memberType: row.memberType,
    avatarType: row.avatarType,
    avatarKey: row.avatarKey,
    identityNumber: row.identityNumber,
    status: effectiveStatus(row.cardStatus, row.expiresAt)
  };
}

// server-lib/provision.ts
import { randomBytes as randomBytes2 } from "node:crypto";
import { eq as eq3, sql as sql2 } from "drizzle-orm";
function generateTempPassword() {
  return randomBytes2(9).toString("base64url");
}
async function createMemberWithLogin(input, provisionLogin, actor) {
  const [existing] = await db.select().from(members).where(eq3(members.email, input.email));
  if (existing) throw new HttpError(409, "A member with this email already exists.");
  let authUserId = null;
  let tempPassword = null;
  if (provisionLogin) {
    const [existingUser] = await db.select().from(user).where(eq3(user.email, input.email));
    if (existingUser) {
      authUserId = existingUser.id;
    } else {
      tempPassword = generateTempPassword();
      const signUpResult = await auth.api.signUpEmail({
        body: { name: input.fullName, email: input.email, password: tempPassword }
      });
      authUserId = signUpResult.user.id;
      await db.execute(sql2`
        UPDATE "user" SET role = 'member', email_verified = true WHERE id = ${authUserId}
      `);
    }
  }
  const [member] = await db.insert(members).values({
    authUserId,
    memberType: input.memberType,
    fullName: input.fullName,
    title: input.title,
    departmentId: input.departmentId ?? null,
    roleId: input.roleId ?? null,
    email: input.email,
    gender: input.gender,
    avatarType: input.avatarType,
    avatarKey: input.avatarKey
  }).returning();
  await logAction(db, {
    actorUserId: actor.id,
    actorName: actor.name,
    action: provisionLogin ? "Created member profile with login access" : "Created member profile",
    targetTable: "members",
    targetId: member.id,
    targetLabel: member.fullName
  });
  return { member, tempPassword };
}

// lib/cloudinary.ts
import { v2 as cloudinary } from "cloudinary";
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});
var UPLOAD_FOLDER = "stb-identity/avatars";
function createSignedUploadParams(publicId) {
  const timestamp2 = Math.round(Date.now() / 1e3);
  const paramsToSign = {
    timestamp: timestamp2,
    folder: UPLOAD_FOLDER,
    public_id: publicId,
    // Restrict to profile-photo-appropriate transforms server-side; the
    // client cannot override these because they're part of the signature.
    allowed_formats: "jpg,png,webp"
  };
  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );
  return {
    timestamp: timestamp2,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder: UPLOAD_FOLDER,
    publicId,
    allowedFormats: paramsToSign.allowed_formats
  };
}

// server-lib/app.ts
var app = new Hono().basePath("/api");
app.use(
  "*",
  cors({
    origin: process.env.BETTER_AUTH_URL ?? "https://identity.samtechbuilds.com",
    credentials: true
  })
);
app.onError((err, c) => {
  if (err instanceof HttpError) return c.json({ error: err.message }, err.status);
  console.error(err);
  return c.json({ error: "Internal server error." }, 500);
});
app.on(
  ["POST"],
  "/auth/sign-up/email",
  (c) => c.json({ error: "Public sign-up is disabled. Accounts are provisioned by an administrator." }, 403)
);
app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw));
app.get("/verify/:token", async (c) => {
  const result = await lookupByToken(c.req.param("token"));
  if (!result) return c.json({ status: "invalid" }, 200);
  return c.json(result);
});
app.get("/departments", async (c) => {
  await requireAuth(c);
  return c.json(await db.select().from(departments));
});
app.get("/roles", async (c) => {
  await requireAuth(c);
  return c.json(await db.select().from(roles));
});
app.post("/departments", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  if (!body.name?.trim()) throw new HttpError(400, "Department name is required.");
  const [created] = await db.insert(departments).values({ name: body.name.trim() }).returning();
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Created department",
    targetTable: "departments",
    targetId: created.id,
    targetLabel: created.name
  });
  return c.json(created, 201);
});
app.patch("/departments/:id", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  if (!body.name?.trim()) throw new HttpError(400, "Department name is required.");
  const [updated] = await db.update(departments).set({ name: body.name.trim() }).where(eq4(departments.id, c.req.param("id"))).returning();
  if (!updated) throw new HttpError(404, "Department not found.");
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Renamed department",
    targetTable: "departments",
    targetId: updated.id,
    targetLabel: updated.name
  });
  return c.json(updated);
});
app.post("/roles", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  if (!body.name?.trim()) throw new HttpError(400, "Role name is required.");
  const [created] = await db.insert(roles).values({ name: body.name.trim(), departmentId: body.departmentId ?? null }).returning();
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Created role",
    targetTable: "roles",
    targetId: created.id,
    targetLabel: created.name
  });
  return c.json(created, 201);
});
app.patch("/roles/:id", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  if (!body.name?.trim()) throw new HttpError(400, "Role name is required.");
  const [updated] = await db.update(roles).set({ name: body.name.trim(), departmentId: body.departmentId ?? null }).where(eq4(roles.id, c.req.param("id"))).returning();
  if (!updated) throw new HttpError(404, "Role not found.");
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Updated role",
    targetTable: "roles",
    targetId: updated.id,
    targetLabel: updated.name
  });
  return c.json(updated);
});
app.get("/members", async (c) => {
  await requireAdmin(c);
  const rows = await db.select({
    member: members,
    card: identityCards
  }).from(members).leftJoin(identityCards, eq4(identityCards.memberId, members.id));
  return c.json(rows);
});
app.post("/members", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  const { member, tempPassword } = await createMemberWithLogin(
    body,
    Boolean(body.provisionLogin),
    { id: session2.user.id, name: session2.user.name }
  );
  return c.json({ member, tempPassword }, 201);
});
app.get("/members/:id", async (c) => {
  await requireAdmin(c);
  const [member] = await db.select().from(members).where(eq4(members.id, c.req.param("id")));
  if (!member) throw new HttpError(404, "Member not found.");
  const [card] = await db.select().from(identityCards).where(eq4(identityCards.memberId, member.id));
  let issuance = null;
  let history = [];
  if (card) {
    history = await db.select().from(cardIssuances).where(eq4(cardIssuances.identityCardId, card.id)).orderBy(desc(cardIssuances.issuedAt));
    issuance = history.find((h) => h.id === card.currentIssuanceId) ?? null;
  }
  return c.json({ member, card, issuance, history });
});
app.patch("/members/:id", async (c) => {
  const session2 = await requireAdmin(c);
  const body = await c.req.json();
  const [updated] = await db.update(members).set({
    fullName: body.fullName,
    title: body.title,
    departmentId: body.departmentId ?? null,
    roleId: body.roleId ?? null,
    employmentStatus: body.employmentStatus,
    avatarType: body.avatarType,
    avatarKey: body.avatarKey,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq4(members.id, c.req.param("id"))).returning();
  if (!updated) throw new HttpError(404, "Member not found.");
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Updated member profile",
    targetTable: "members",
    targetId: updated.id,
    targetLabel: updated.fullName
  });
  return c.json(updated);
});
app.delete("/members/:id", async (c) => {
  const session2 = await requireAdmin(c);
  const [existing] = await db.select().from(members).where(eq4(members.id, c.req.param("id")));
  if (!existing) throw new HttpError(404, "Member not found.");
  await db.delete(members).where(eq4(members.id, existing.id));
  await db.insert(auditLogs).values({
    actorUserId: session2.user.id,
    actorName: session2.user.name,
    action: "Deleted member profile",
    targetTable: "members",
    targetId: existing.id,
    targetLabel: existing.fullName
  });
  return c.json({ ok: true });
});
app.post("/members/:id/card", async (c) => {
  const session2 = await requireAdmin(c);
  const card = await issueCard(c.req.param("id"), { id: session2.user.id, name: session2.user.name });
  return c.json(card, 201);
});
app.post("/members/:id/card/renew", async (c) => {
  const session2 = await requireAdmin(c);
  const card = await renewCard(c.req.param("id"), { id: session2.user.id, name: session2.user.name });
  return c.json(card);
});
for (const action of ["suspend", "reactivate", "revoke"]) {
  const status = action === "suspend" ? "suspended" : action === "reactivate" ? "active" : "revoked";
  app.post(`/members/:id/card/${action}`, async (c) => {
    const session2 = await requireAdmin(c);
    const card = await setCardStatus(c.req.param("id"), status, {
      id: session2.user.id,
      name: session2.user.name
    });
    return c.json(card);
  });
}
app.get("/me", async (c) => {
  const session2 = await requireAuth(c);
  const [member] = await db.select().from(members).where(eq4(members.authUserId, session2.user.id));
  if (!member) throw new HttpError(404, "No member profile is linked to this account.");
  return c.json(member);
});
app.get("/me/card", async (c) => {
  const session2 = await requireAuth(c);
  const [member] = await db.select().from(members).where(eq4(members.authUserId, session2.user.id));
  if (!member) throw new HttpError(404, "No member profile is linked to this account.");
  const [card] = await db.select().from(identityCards).where(eq4(identityCards.memberId, member.id));
  if (!card) return c.json({ card: null, issuance: null });
  const [issuance] = await db.select().from(cardIssuances).where(eq4(cardIssuances.id, card.currentIssuanceId ?? ""));
  return c.json({ card, issuance: issuance ?? null });
});
app.post("/uploads/avatar-sign", async (c) => {
  const session2 = await requireAuth(c);
  const { memberId } = await c.req.json();
  if (session2.user.role !== "admin") {
    const [member] = await db.select().from(members).where(eq4(members.authUserId, session2.user.id));
    if (!member || member.id !== memberId) {
      throw new HttpError(403, "You may only upload a photo for your own profile.");
    }
  }
  return c.json(createSignedUploadParams(`member-${memberId}-${Date.now()}`));
});
app.get("/audit-logs", async (c) => {
  await requireAdmin(c);
  const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200);
  return c.json(rows);
});
app.get("/settings", async (c) => {
  await requireAuth(c);
  const [settings] = await db.select().from(companySettings);
  return c.json(settings ?? null);
});
app.patch("/settings", async (c) => {
  await requireAdmin(c);
  const body = await c.req.json();
  const [updated] = await db.insert(companySettings).values({ id: 1, brandName: body.brandName ?? "Sam Tech Builds", tagline: body.tagline ?? "", domain: body.domain ?? "", logoUrl: body.logoUrl }).onConflictDoUpdate({ target: companySettings.id, set: body }).returning();
  return c.json(updated);
});

// server-lib/entry.ts
var config = { runtime: "nodejs" };
var handler = (request) => app.fetch(request);
var GET = handler;
var POST = handler;
var PUT = handler;
var PATCH = handler;
var DELETE = handler;
var OPTIONS = handler;
var HEAD = handler;
export {
  DELETE,
  GET,
  HEAD,
  OPTIONS,
  PATCH,
  POST,
  PUT,
  config
};
