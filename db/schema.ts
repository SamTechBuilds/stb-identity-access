import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
  primaryKey,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Better Auth tables (schema shape required by better-auth's Drizzle adapter)
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // STB-specific: role drives authorization in every protected API route.
  role: text("role").notNull().default("member"), // 'admin' | 'member'
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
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
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// STB Identity domain schema
// ---------------------------------------------------------------------------

export const memberTypeEnum = pgEnum("member_type", ["employee", "intern", "contractor"]);
export const genderEnum = pgEnum("gender", ["male", "female"]);
export const avatarTypeEnum = pgEnum("avatar_type", ["illustrated", "photo"]);
export const employmentStatusEnum = pgEnum("employment_status", ["active", "inactive"]);
export const cardStatusEnum = pgEnum("card_status", ["active", "suspended", "expired", "revoked"]);

export const departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  departmentId: uuid("department_id").references(() => departments.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Personal / employment information — mutable. The identity number never
// lives here, so changing department/role/title never touches numbering.
export const members = pgTable("members", {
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
  avatarKey: text("avatar_key").notNull(), // illustrated variant id, or Cloudinary public_id
  employmentStatus: employmentStatusEnum("employment_status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// One independent sequential counter per member_type per year.
// Incremented inside a single atomic transaction at issuance time —
// never computed on the frontend.
export const identityCounters = pgTable(
  "identity_counters",
  {
    memberType: memberTypeEnum("member_type").notNull(),
    year: integer("year").notNull(),
    lastSequence: integer("last_sequence").notNull().default(0),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.memberType, t.year] }),
  })
);

// The permanent identity record. identity_number never changes and is
// never reused, even across suspensions/revocations/renewals.
export const identityCards = pgTable("identity_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  memberId: uuid("member_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" })
    .unique(),
  identityNumber: text("identity_number").notNull().unique(),
  memberTypeAtIssuance: memberTypeEnum("member_type_at_issuance").notNull(),
  originalIssuedAt: timestamp("original_issued_at").notNull().defaultNow(),
  status: cardStatusEnum("status").notNull().default("active"),
  currentIssuanceId: uuid("current_issuance_id"),
});

// Versioned issuance history. Renewal inserts a new row carrying the same
// identityCardId forward; the previous row is retained and superseded.
export const cardIssuances = pgTable("card_issuances", {
  id: uuid("id").primaryKey().defaultRandom(),
  identityCardId: uuid("identity_card_id")
    .notNull()
    .references(() => identityCards.id, { onDelete: "cascade" }),
  issuedAt: timestamp("issued_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  status: cardStatusEnum("status").notNull().default("active"),
  previousIssuanceId: uuid("previous_issuance_id"),
  verificationToken: text("verification_token").notNull().unique(),
  tokenActive: boolean("token_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
  actorName: text("actor_name").notNull(),
  action: text("action").notNull(),
  targetTable: text("target_table"),
  targetId: text("target_id"),
  targetLabel: text("target_label"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const companySettings = pgTable("company_settings", {
  id: integer("id").primaryKey().default(1),
  brandName: text("brand_name").notNull().default("Sam Tech Builds"),
  tagline: text("tagline").notNull().default("One Identity. One Team. One Standard."),
  domain: text("domain").notNull().default("identity.samtechbuilds.com"),
  logoUrl: text("logo_url"),
});

// ---------------------------------------------------------------------------
// Relations (for ergonomic query API)
// ---------------------------------------------------------------------------

export const membersRelations = relations(members, ({ one }) => ({
  department: one(departments, { fields: [members.departmentId], references: [departments.id] }),
  role: one(roles, { fields: [members.roleId], references: [roles.id] }),
  identityCard: one(identityCards, { fields: [members.id], references: [identityCards.memberId] }),
}));

export const identityCardsRelations = relations(identityCards, ({ one, many }) => ({
  member: one(members, { fields: [identityCards.memberId], references: [members.id] }),
  issuances: many(cardIssuances),
}));

export const cardIssuancesRelations = relations(cardIssuances, ({ one }) => ({
  card: one(identityCards, { fields: [cardIssuances.identityCardId], references: [identityCards.id] }),
}));

export const rolesRelations = relations(roles, ({ one }) => ({
  department: one(departments, { fields: [roles.departmentId], references: [departments.id] }),
}));
