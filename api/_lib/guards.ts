import type { Context } from "hono";
import { auth } from "../../lib/auth";

export async function getSession(c: Context) {
  return auth.api.getSession({ headers: c.req.raw.headers });
}

/** Throws a Response-like error the Hono error handler turns into 401/403. */
export class HttpError extends Error {
  constructor(public status: 401 | 403 | 404 | 409 | 400, message: string) {
    super(message);
  }
}

export async function requireAuth(c: Context) {
  const session = await getSession(c);
  if (!session) throw new HttpError(401, "Sign in required.");
  return session;
}

export async function requireAdmin(c: Context) {
  const session = await requireAuth(c);
  if (session.user.role !== "admin") throw new HttpError(403, "Admin access required.");
  return session;
}
