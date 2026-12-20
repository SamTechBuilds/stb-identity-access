import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db/client";
import * as schema from "../db/schema";

// Server-only. Mounted at /api/auth/* (see api/[[...route]].ts).
//
// `role` ("admin" | "member") lives on the `user` table (db/schema.ts) and
// is the single source of truth for authorization — every protected API
// route checks session.user.role, never a client-supplied value.
export const auth = betterAuth({
    database: drizzleAdapter(db, {
          provider: "pg",
          schema: {
                  user: schema.user,
                  session: schema.session,
                  account: schema.account,
                  verification: schema.verification,
          },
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
          "http://localhost:5173",
        ],
    emailAndPassword: {
          enabled: true,
          minPasswordLength: 10,
    },
    user: {
          additionalFields: {
                  role: {
                            type: "string",
                            defaultValue: "member",
                            input: false, // never settable by the client — admin-only, server-side
                  },
          },
    },
    session: {
          expiresIn: 60 * 60 * 24 * 7, // 7 days
          updateAge: 60 * 60 * 24, // refresh once a day
    },
    advanced: {
          useSecureCookies: process.env.NODE_ENV === "production",
    },
});

export type Session = typeof auth.$Infer.Session;
