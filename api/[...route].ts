import { app } from "./_app";

// Vercel's Node.js runtime (18+) accepts a Web-standard
// fetch(request: Request): Promise<Response> handler directly, so Hono's
// `app.fetch` can be exported as-is — no adapter package needed.
export const config = { runtime: "nodejs" };

export default app.fetch;
