# Decisions log

Record every dependency added beyond the approved list, and any deviation from the setup guide.
Each entry: **what**, **why**, **size / impact**, **status**.

## Dependencies

### Approved stack (installed)

| Package | Version | Type | Notes |
|---|---|---|---|
| next | 16.5.1 | runtime | App Router, Turbopack build, `output: 'standalone'` |
| react, react-dom | 19.3.1 | runtime | |
| lucide-react | 1.89.0 | runtime | Tree-shaken per icon; only imported icons ship |
| payload | 3.95.0 | runtime | CMS core |
| @payloadcms/next | 3.95.0 | runtime | Admin UI + REST routes inside Next.js |
| @payloadcms/db-postgres | 3.95.0 | runtime | Bundles the PostgreSQL driver (`pg`) and Drizzle |
| typescript | 6.0.3 | dev | See "TypeScript 6, not 7" below |
| tailwindcss, @tailwindcss/postcss | 4.3.5 | dev | |
| eslint | 10.16.0 | dev | Flat config |
| eslint-config-next | 16.5.1 | dev | core-web-vitals + typescript presets |
| @types/react, @types/node | 19.3.3 / 24.x | dev | `@types/node` pinned to the Node 24 LTS line used in Docker |
| playwright, @playwright/test | 1.65.2 | dev | |
| @lhci/cli | 0.17.0 | dev | Lighthouse CI (listed under "Performance Testing" in the stack) |

### Additions beyond the guide's dependency list

| Package | Why | Size / impact | Status |
|---|---|---|---|
| graphql 16.15.0 | Required **peer dependency** of `payload`; installation fails without it. The GraphQL API itself is disabled (`graphQL.disable: true`), so no GraphQL routes are exposed. | ~6.7 MB unpacked, server-only, zero client bundle impact | Needs sign-off (unavoidable with Payload) |
| @types/react-dom 19.3.0 | Type definitions for `react-dom`; required for strict TypeScript. | Types only, dev-only | Needs sign-off (trivial) |
| @payloadcms/richtext-lexical 3.95.0 | Rich text in page-builder sections (Text, Image & text, FAQ answers). Default toolbar minus uploads, relationships, checklists and sub/superscript; headings limited to H2–H4 (the hero owns the H1); links to pages or URLs. Rendered on the server with its JSX converter. | ~13 MB unpacked; editor code loads only in `/admin`. Public pages render to plain HTML with no client JS. | **Approved** (page-builder task) |
| @payloadcms/live-preview-react 3.95.0 | Live preview: the editor's side-by-side preview refreshes the server-rendered page on every autosave (`RefreshRouteOnSave`). | ~40 KB + ~90 KB `@payloadcms/live-preview`; a tiny client component that loads **only in draft mode**. | **Approved** (page-builder task) |
| sharp 0.35.6 | Payload image sizes (`thumbnail` 480×320, `og` 1200×630), WebP conversion, focal point and crop for uploads. Also used by `scripts/generate-*.mjs`. Was already installed transitively by Next.js; now a direct dependency so Payload can use it. | ~1 MB JS + native binary; server-only | **Approved** (page-builder task) |

### Overrides

| Override | Why |
|---|---|
| `happy-dom: ^21.0.4` | `@payloadcms/richtext-lexical` → `@lexical/headless` pulls a happy-dom version with a high-severity advisory. Patch bump; verified the headless editor still loads. Server/admin only. |
| `dompurify: ^3.5.1` | `@payloadcms/ui` → `monaco-editor` pins DOMPurify 3.4.17, which has a high-severity advisory (GHSA-qm7q-q8h9-jg8q). Patch-level bump, admin-only code path. Remove once Payload ships a fixed `monaco-editor`. |

### Known advisories (accepted)

- **esbuild ≤0.24.2 (moderate)** via `drizzle-kit` → `@esbuild-kit/*`, pulled in by `@payloadcms/db-postgres`. Only affects esbuild's *dev server*, which this project never runs. No upstream fix available. Re-check with `npm audit --omit=dev` when upgrading Payload.

### Considered, not installed

| Package | Reason it might be wanted | Decision |
|---|---|---|
| clsx / tailwind-merge | Class name utilities | Replaced by a 15-line `src/lib/cn.ts`. Variants are designed not to conflict, so no merge step is needed. |
| Radix UI | Accessible primitives | Not needed yet: native `<dialog>`, `<select>`, checkbox and a small tooltip cover current needs. |

## Architecture deviations from the guide

### Route groups instead of a single root layout
The guide shows `src/app/layout.tsx` + `page.tsx`. Payload's admin renders its own `<html>`, so the app uses two
**root layouts** in route groups:

- `src/app/(frontend)/` — public site: `layout.tsx`, `page.tsx`, `globals.css`
- `src/app/(payload)/` — Payload admin (`/admin`) and REST API (`/api/*`)

Metadata routes (`robots.ts`, `icon.svg`) and `/api/health` live at `src/app/` root because metadata files are not
picked up inside route groups.

### TypeScript 6, not 7
TypeScript 7.0 (native port) is the latest release, but `eslint-config-next@16.5` requires `typescript <6.1`.
Upgrade once `eslint-config-next` supports 7.

### No `loading.tsx` at the frontend group level
A group-level loading boundary makes Next stream a `200` response before `notFound()` runs, so missing pages
returned HTTP 200 instead of 404 (bad for SEO). Add loading UI per-route only where data is slow and 404 status is not
a concern.

### Package manager: npm
`npm` is used (lockfile: `package-lock.json`). It ships with the Node Docker image and avoids pnpm's build-script
allow-listing for `esbuild`/`unrs-resolver`.

## Page builder

### Sections as Payload blocks, with a "Design" tab per section

Each section is a Payload block with two tabs: **Content** (what to say) and **Design** (background, spacing,
layout variant, anchor). Editors pick from 12 designed sections with 2–4 variations each, instead of free-form
styling. This keeps every page on-brand and accessible, and mirrors how professional WordPress themes expose
"sections + options" rather than raw CSS.

### Section backgrounds are token overrides

`.scheme-muted`, `.scheme-dark` and `.scheme-brand` redefine the colour tokens locally, so every button, card and
text colour inside a section adapts automatically. Each scheme uses literal token values — referencing
`--background` from `--muted` and vice versa on the same element creates a cycle that invalidates both.

### SVG uploads are not allowed

The Media collection accepts PNG, JPEG, WebP, AVIF and GIF only. SVG can carry scripts (stored XSS) when served
from the same origin. Logos should be uploaded as PNG/WebP.

### Homepage = CMS page with slug `home`

`/` is rewritten to `/home` (and `/home` redirects to `/`), so the homepage uses the same route, caching and live
preview as every other page. Until a `home` page is published, a starter screen is shown instead of a 404.

### Separate database for tests

Playwright and Lighthouse run the production build on port **3100** against `next_js_cms_e2e`
(`scripts/test-env.mjs`), seeded by `npm run test:e2e:seed`. Tests never read or write the development database,
and never reuse a dev server on port 3000.

### Migrations are skipped during `next build`

`prodMigrations` is disabled while `NEXT_PHASE === 'phase-production-build'`. Builds must not change a database
(and usually have none, e.g. in Docker); migrations run when the production server starts.

### Visual page builder: custom route, no new dependencies

The builder (`/builder/:id`) is a separate route group next to the Payload admin, because Payload's edit view
cannot be rearranged into a canvas + inspector layout. It reuses what already exists instead of adding packages:

- **Forms** are generated from the Payload block configs (client-safe: they import only types), so the admin and the
  builder can never disagree about fields, defaults, conditions or limits.
- **Canvas** renders the real section components inside a same-origin iframe through a React portal, with the
  site's stylesheets mirrored in. Media queries therefore respond to the frame width: tablet and phone previews use
  the real breakpoints, and desktop renders at 1280 px scaled to fit.
- **Saving** goes through Payload's REST API with the editor's own session (same access control as `/admin`):
  autosave drafts, Save (draft version) and Publish.
- **Rich text** uses a small contenteditable editor with a Lexical JSON ↔ HTML converter instead of embedding the
  full Lexical editor. It covers the features enabled in `payload.config.ts`; anything else stays editable in the
  classic editor.
- **Drag and drop** in Layers uses the native HTML5 API.

The editor chrome is always light (`<html data-theme="light">` opts out of the OS dark tokens).
