// Local API dev server — NOT used in production (Vercel uses
// api/[...route].ts as serverless functions). Lets you run the API with
// `npm run api:dev` while iterating against a real Neon database, with the
// Vite dev server proxying /api to it (see vite.config.ts).
import "dotenv/config";
import { serve } from "@hono/node-server";
import { app } from "../server-lib/app";

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, () => {
  console.log(`STB Identity API listening on http://localhost:${port}`);
});
