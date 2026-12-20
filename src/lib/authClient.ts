import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "../../lib/auth";

// baseURL defaults to same-origin "/api/auth" in production; VITE_API_BASE
// lets local dev point at a deployed API if you're not running `vercel dev`.
// Better Auth's client requires an ABSOLUTE base URL — a bare "/api/auth"
// throws "Invalid base URL". When VITE_API_BASE isn't set, fall back to the
// browser's own origin (works for any deployment URL: prod, preview, local).
// inferAdditionalFields<typeof auth>() is a type-only import (verbatimModuleSyntax
// strips it at build time) — it teaches the client session type about the
// custom `role` field defined in lib/auth.ts without bundling any server code.
const resolvedOrigin =
    import.meta.env.VITE_API_BASE ??
    (typeof window !== "undefined" ? window.location.origin : "");

export const authClient = createAuthClient({
    baseURL: `${resolvedOrigin}/api/auth`,
    plugins: [inferAdditionalFields<typeof auth>()],
});

export const { useSession, signIn, signOut } = authClient;
