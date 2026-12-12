# Deployment

The app ships as a single Docker image (Next.js standalone output with Payload CMS inside) plus a PostgreSQL database.
Target platform: **Coolify**, fronted by **Cloudflare**.

## Environments

Keep one set of variables per environment. Never reuse secrets across environments.

| Variable | Build time | Runtime | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **yes** (build arg) | yes | Public origin, e.g. `https://example.com`. Inlined into the client bundle. |
| `DATABASE_URL` | no | **yes** | `postgres://user:pass@host:5432/db` |
| `PAYLOAD_SECRET` | no | **yes** | ≥32 random chars. Changing it invalidates all admin sessions. |

`src/config/env.ts` validates runtime variables and fails fast with a clear error. During `next build` it uses
placeholders, so the image can be built without secrets.

## Database migrations

- **Development:** Payload *pushes* schema changes automatically (`push: true` when `NODE_ENV !== 'production'`).
- **Staging / production:** schema changes go through migrations in `src/migrations/`. They are bundled into the
  build and **run automatically on server start** (`prodMigrations` in `src/payload.config.ts`).

Workflow when you change a collection:

```bash
npm run migrate:create -- describe-change   # generates src/migrations/<timestamp>_describe-change.ts
npm run generate:types                      # refresh src/payload-types.ts
```

Commit both, then deploy. An initial migration (`20261210_085202_initial`) is already included.

> Don't point a dev server (push mode) at a database managed by migrations. Use a separate database per environment.

## Coolify

1. Create a **PostgreSQL** resource (17.x). Copy its internal connection URL.
2. Create an **Application** from this Git repo, build pack **Dockerfile**.
3. Environment variables:
   - `DATABASE_URL` — the internal Postgres URL
   - `PAYLOAD_SECRET` — generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `NEXT_PUBLIC_SITE_URL` — mark as **Build Variable** so it reaches the Docker build arg
4. Port: `3000`. Health check path: `/api/health`.
5. Persistent storage: mount a volume at **`/app/media`** (Payload uploads). Without it, uploads are lost on redeploy.
6. Set the domain; Coolify provisions SSL (or terminate at Cloudflare, see below).
7. Deploy. On first start, migrations run, then visit `/admin` to create the first admin user.

## Cloudflare

- DNS record proxied (orange cloud) to the Coolify server. SSL mode **Full (strict)**.
- Cache rules:
  - Cache `/_next/static/*` — long-lived, immutable (Next sets `Cache-Control: public, max-age=31536000, immutable`).
  - **Bypass** cache for `/admin*` and `/api/*`.
  - Respect origin headers for everything else (Next sends `s-maxage` for ISR pages).
- Brotli on. Leave Rocket Loader **off** (it breaks React hydration).
- Optional: WAF rate limit on `/api/users/login`.

## Local production smoke test

```bash
docker compose up -d postgres
PAYLOAD_SECRET=<32+ chars> docker compose --profile app up --build
```

## Release checklist

- [ ] `npm run validate` (typecheck, lint, build) passes
- [ ] `npm run test:e2e` passes
- [ ] `npm run lhci` passes
- [ ] New collection changes have a migration + regenerated types
- [ ] Production env vars set; `PAYLOAD_SECRET` unique to the environment
- [ ] `/app/media` volume mounted; database backups scheduled in Coolify
- [ ] `/api/health` returns `200`; `/admin` login works; logs clean after deploy
