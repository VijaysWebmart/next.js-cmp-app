# Next.js CMS

A production-ready foundation: **Next.js 16** (App Router) · **React 19** · **TypeScript (strict)** ·
**Tailwind CSS 4** · **Payload CMS 3** on **PostgreSQL** · Playwright · Lighthouse CI · Docker / Coolify.

## Requirements

- Node.js ≥ 20.19 (Docker image uses Node 24)
- PostgreSQL 15+ — only needed for the CMS (`/admin`, `/api/*`) and CMS pages (`/[slug]`). The home page and design
  system render without a database.
- Docker (optional) for the local database and production image

## Getting started

```bash
npm install
cp .env.example .env              # then set PAYLOAD_SECRET (32+ random chars)
docker compose up -d postgres     # or point DATABASE_URL at your own Postgres
npm run dev
```

- Site: http://localhost:3000
- Design system: http://localhost:3000/design-system
- CMS admin: http://localhost:3000/admin (create the first user on first visit)
- Visual page builder: http://localhost:3000/builder (log in to the CMS first)
- Section library: http://localhost:3000/design-system/blocks

Want a ready-made site to start from? `npm run seed` adds sample images, a designed Home, About and Pricing
page, and header/footer menus. It never overwrites existing pages. See [the page builder guide](docs/page-builder.md).

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack). Payload pushes schema changes to the dev database. |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript + restricted imports) |
| `npm run validate` | typecheck + lint + build — run after every major change |
| `npm run seed` | Add sample media, Home/About/Pricing pages and menus to the database in `.env` (idempotent) |
| `npm run test:e2e:seed` | Migrate + seed the separate test database `next_js_cms_e2e` (create it once: `createdb next_js_cms_e2e`) |
| `npm run test:e2e` | Playwright at 390 / 768 / 1440 px against the production build on port 3100 and the test database (run `npm run build` and `npm run test:e2e:seed` first; first time: `npm run test:e2e:install`) |
| `npm run lhci` | Lighthouse CI on Home, About, Pricing and the design system (same server and database as e2e; needs Chrome) |
| `npm run generate:samples` | Regenerate sample artwork (`public/images/samples`) and section previews (`public/blocks`) |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after changing collections |
| `npm run generate:importmap` | Regenerate the Payload admin import map after adding custom admin components |
| `npm run migrate:create -- <name>` / `npm run migrate` | Create / run database migrations |

## Project structure

```text
src/
├── app/
│   ├── (frontend)/          # Public site: layout, globals.css (design tokens), pages
│   │   ├── [slug]/          # Every CMS page incl. the homepage (ISR, revalidated on publish)
│   │   └── design-system/   # Component showcase + /blocks section library
│   ├── (builder)/builder/   # Visual page builder (/builder/:id), editors only
│   ├── (payload)/           # Payload admin (/admin) + REST API (/api/*)
│   ├── api/health/          # Liveness probe for Docker / Coolify
│   ├── next/preview/        # Draft-mode entry for live preview (logged-in editors only)
│   ├── icon.svg, robots.ts, sitemap.ts
├── collections/             # Payload collections (Pages, Media, Users) + hooks, slug field
├── globals/                 # Header and Footer menus (CMS-editable)
├── components/
│   ├── ui/                  # Primitives (Button, Input, Dialog, Table, Toast…)
│   ├── layout/              # Header, footer, nav, sidebar, container
│   └── shared/              # PageHeader, Section, EmptyState, DataList
├── config/                  # env.ts (validated env), site.ts (name, nav)
├── features/
│   ├── builder/             # Visual page builder: canvas, inspector, panels, autosave, undo
│   ├── page-builder/        # Section configs + components, shared fields, admin labels, sample content
│   ├── pages/               # Page queries, metadata, preview, starter homepage
│   └── design-system/       # Component demos
├── hooks/                   # useToast, useDisclosure
├── lib/                     # cn, formatting helpers
├── migrations/              # Payload/Drizzle migrations (run on prod start)
├── seed/                    # npm run seed
├── services/                # Payload Local API client, header/footer queries
├── types/                   # Shared TypeScript types
├── payload.config.ts
└── payload-types.ts         # Generated — do not edit
tests/                       # Playwright specs
docs/                        # decisions, components, deployment
```

## Conventions

- **Server components by default.** Add `'use client'` only for interactivity, and keep those components small.
- **Design tokens** live in `src/app/(frontend)/globals.css`. Use semantic classes (`bg-surface`,
  `text-muted-foreground`), never raw palette colours. Dark mode follows the OS setting.
- **Business logic** stays out of components: data access in `src/features/*/queries.ts` → `src/services/`.
- **Env vars** are read through `src/config/env.ts` (server) or `NEXT_PUBLIC_*` (client). Never commit `.env`.
- **Dependencies:** only the approved stack. Anything new needs approval and an entry in
  [`docs/decisions.md`](docs/decisions.md). Restricted libraries (Axios, Lodash, Moment, Framer Motion, MUI…) are
  blocked by ESLint.
- Use `lucide-react` for icons, `next/font` for fonts, `next/image` for images.

## Docs

- [Page builder: editor guide + adding sections](docs/page-builder.md)
- [Component library](docs/components.md)
- [Deployment (Docker, Coolify, Cloudflare)](docs/deployment.md)
- [Decisions & dependency log](docs/decisions.md)
