# STB Identity

Digital identity management & verification platform for Sam Tech Builds —
standalone at `identity.samtechbuilds.com`.

Stack: React + TypeScript + Vite + Tailwind (frontend), Hono API on Vercel
serverless functions (backend), Neon Postgres + Drizzle ORM (database),
Better Auth (authentication), Cloudinary (avatar photo uploads).

---

## 1. Create the Neon database

1. Sign up / sign in at [console.neon.tech](https://console.neon.tech) and create a new project (e.g. `stb-identity`).
2. Open the project's **Connection Details** panel and copy the **pooled** connection string (hostname contains `-pooler`). That's your `DATABASE_URL`.

## 2. Create the Cloudinary account

1. Sign up at [cloudinary.com](https://cloudinary.com) (the free tier is enough).
2. From the dashboard, copy **Cloud name**, **API Key**, and **API Secret**.

## 3. Configure environment variables

Copy `.env.example` to `.env` and fill in every value:

```bash
cp .env.example .env
```

- `DATABASE_URL` — from step 1
- `BETTER_AUTH_SECRET` — generate with `openssl rand -base64 32`
- `BETTER_AUTH_URL` — `https://identity.samtechbuilds.com` (or your actual domain)
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` — from step 2

**Never commit `.env`** — it's already in `.gitignore`.

## 4. Install dependencies and run migrations

```bash
npm install
npm run db:generate   # already run once — only needed again if you change db/schema.ts
npm run db:migrate    # applies db/migrations/*.sql to your Neon database
```

If you'd like realistic sample data (mirroring the Phase 1 preview — founder,
a few employees, an intern, with cards already issued):

```bash
npm run db:seed
```

## 5. Create the first admin account

There's no public sign-up by design — every account is provisioned by an
admin from the console. That's a chicken-and-egg problem for the very first
admin, so there's a one-time bootstrap script:

```bash
npm run db:bootstrap-admin -- "Samuel Reyes" sam@samtechbuilds.com
```

It'll prompt for a password (don't pass it as a CLI argument), create the
Better Auth account, set its role to `admin`, and link it to a matching
`members` row by email if one exists (the seed script creates one for
`sam@samtechbuilds.com`).

## 6. Run it locally

Two processes:

```bash
npm run api:dev   # Hono API on http://localhost:8787
npm run dev       # Vite dev server on http://localhost:5173, proxying /api to the above
```

Sign in at `http://localhost:5173/login`.

## 7. Deploy to Vercel

```bash
git init && git add -A && git commit -m "STB Identity"
git remote add origin <your-new-repo-url>
git push -u origin main
```

Then in the [Vercel dashboard](https://vercel.com/new):

1. **Import** the repository as a new project.
2. Framework preset: **Vite** (should auto-detect; build command `npm run build`, output directory `dist` — already set in `vercel.json`).
3. Under **Environment Variables**, add everything from your `.env` (all six values — `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, the three `CLOUDINARY_*` vars). Leave `VITE_API_BASE` unset.
4. Deploy.

## 8. Point your subdomain at it

In your domain registrar / DNS provider for `samtechbuilds.com`:

1. In Vercel: **Project → Settings → Domains → Add** → enter `identity.samtechbuilds.com`.
2. Vercel will show you a CNAME target (something like `cname.vercel-dns.com`).
3. In your DNS provider, add a **CNAME** record: host `identity`, value the target Vercel gave you.
4. Wait for DNS propagation (usually minutes, sometimes longer) — Vercel's dashboard shows a green check once it verifies.
5. Vercel issues the SSL certificate automatically once DNS resolves.

Once that's live, run step 5 (bootstrap-admin) and step 4's seed/migrate
against production exactly as you did locally — just run those npm scripts
from your machine with `DATABASE_URL` pointed at the **same** Neon database
your Vercel project uses (they share one Neon project; there's nothing
Vercel-side to run migrations through).

---

## Project structure

```
src/            Frontend (React + Vite) — nothing here ever touches the database directly
api/            Hono routes, deployed as Vercel serverless functions
db/             Drizzle schema, migrations, seed & admin-bootstrap scripts
lib/            Server-only: Better Auth config, Cloudinary signed uploads
dev/            Local-only API dev server (not deployed)
```

`src/` and `api/`+`db/`+`lib/` are strictly separated: the frontend never
imports database/auth-secret-bearing code (verified at build time — see
the build log's bundle, which contains no `DATABASE_URL` or Cloudinary
secret strings).

## What's implemented

- Atomic, per-category-per-year identity numbering (`STB-2026-001`,
  `STB-INT-2026-001`, `STB-CON-2026-001`, …) via a transactional counter —
  see `db/numbering.ts`.
- Permanent identity numbers with versioned renewals — `identity_cards`
  (permanent) vs `card_issuances` (versioned) — see `api/_lib/cards.ts`.
- Public verification (`GET /api/verify/:token`) returns only the approved
  public projection, with active/suspended/expired/revoked/invalid states.
- Admin-provisioned accounts only — no public sign-up (`api/app.ts` blocks
  the public `/api/auth/sign-up/email` route; provisioning happens through
  `api/_lib/provision.ts`, called only from `POST /api/members`).
- Member profile (`members`) and auth account (`user`) are linked by
  `members.authUserId`, never assumed interchangeable.
- Cloudinary uploads are signed server-side; the API secret never reaches
  the browser.

## Known gaps / next steps

- PNG/PDF card export is stubbed in the UI (`CardPreview.tsx`) — wire up
  `html-to-image` + `jspdf` or a server-side render.
- No automated job marks a card `expired` when its issuance's `expiresAt`
  passes — the public verify endpoint computes this on the fly
  (`api/_lib/verify.ts`), but the admin-facing `identity_cards.status`
  column itself isn't flipped until an admin acts on it. A scheduled
  Vercel Cron Job calling a small `/api/cron/expire-cards` route would
  close this gap.
- Department/role management UI is read-only (create/edit department or
  role has no form yet).
- No automated tests.
