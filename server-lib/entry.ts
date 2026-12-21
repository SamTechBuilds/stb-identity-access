import { app } from "./app";

export const config = { runtime: "nodejs" };

// Vercel's Node runtime calls named method exports with a Web Request.
// A default export is treated as a legacy (req, res) handler, which breaks Hono.
const handler = (request: Request) => app.fetch(request);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
export const HEAD = handler;
