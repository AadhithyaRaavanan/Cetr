# E-Certificate Management & Verification Platform

Admins issue digital certificates with a unique, human-readable Certificate ID
and a QR code; anyone can verify a certificate's authenticity at a public
verification page.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma ORM 7
(with the `@prisma/adapter-pg` PostgreSQL driver adapter), argon2 password
hashing, and Puppeteer for server-side certificate PDF generation.

## Installation

```bash
npm install
```

`postinstall` runs `prisma generate` automatically. Puppeteer downloads a
bundled Chromium on install (~200MB).

## Environment setup

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgresql://user:pass@host:5432/db?sslmode=require` |
| `AUTH_SECRET` | Random secret used to sign internal render tokens and hash IPs in verification logs. Generate with `openssl rand -base64 32`. |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the app, used to build the verification URLs embedded in QR codes (e.g. `http://localhost:3000` in dev). |
| `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` | Dev-only admin account created by the seed script. |

## Database setup

Requires a reachable PostgreSQL database (this project does not provision one
for you — point `DATABASE_URL` at your own instance, e.g. a local Postgres,
Docker container, Neon, or Supabase database).

```bash
npm run prisma:migrate   # applies migrations (prisma migrate dev)
npm run prisma:seed      # seeds a dev admin account + default certificate template
```

`prisma migrate dev` also auto-runs the seed script (configured in
`prisma.config.ts`).

Other Prisma commands:

```bash
npm run prisma:generate        # regenerate the Prisma Client into src/generated/prisma
npm run prisma:migrate:deploy  # apply migrations in production (no seeding, no dev prompts)
npm run prisma:studio          # browse the database
```

## Development

```bash
npm run dev
```

- `/` — landing page
- `/verify` — public certificate verification (manual entry)
- `/verify/[certificateId]` — public verification result (also the QR code target)
- `/admin/login` — admin sign-in
- `/admin/dashboard`, `/admin/certificates`, `/admin/recipients`,
  `/admin/templates`, `/admin/logs`, `/admin/settings` — admin console

Sign in with the `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` you set in `.env`.

## Production build

```bash
npm run build
npm run start
```

Certificate PDF generation (`/api/certificates/[certificateId]/pdf`) launches
Puppeteer with `--no-sandbox`, so it needs to run under Node.js (not an edge
runtime) with the shared libraries Chromium expects — this is already the
case on a standard Linux server/container.

## Project structure

```
prisma/                    Prisma schema, migrations, seed script
src/lib/db                 Prisma client singleton
src/lib/auth                Sessions (argon2 + DB-backed sessions), DAL (getCurrentAdmin/requireAdmin)
src/lib/certificates         Certificate ID generation, issue/revoke/list service, bulk CSV issuance
src/lib/qr                  Server-side QR code generation
src/lib/validation           Zod schemas
src/components/certificate    Certificate template components + template registry
src/app/admin                 Admin console (login + protected route group)
src/app/verify                 Public verification pages
src/app/internal               Internal, signed-token-gated certificate render route (Puppeteer target)
src/app/api                    Route handlers (certificate PDF download)
proxy.ts                       Defense-in-depth redirect for unauthenticated /admin/* requests
```

Every admin Server Action and page independently re-checks the session via
`requireAdmin()` — `proxy.ts` is a convenience redirect only, not the source
of truth for authorization.
