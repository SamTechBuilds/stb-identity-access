import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "../../lib/auth";

// baseURL defaults to same-origin "/api/auth" in production; VITE_API_BASE
// lets local dev point at a deployed API if you're not running `vercel dev`.
// inferAdditionalFields<typeof auth>() is a type-only import (verbatimModuleSyntax
// strips it at build time) — it teaches the client session type about the
// custom `role` field defined in lib/auth.ts without bundling any server code.
export const authClient = createAuthClient({
  baseURL: `${import.meta.env.VITE_API_BASE ?? ""}/api/auth`,
  plugins: [inferAdditionalFields<typeof auth>()],
});

export const { useSession, signIn, signOut } = authClient;
