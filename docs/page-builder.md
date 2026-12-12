# Page builder

Pages are built from **sections**: designed, responsive building blocks you stack in any order.
Browse every section and its variations at [`/design-system/blocks`](http://localhost:3000/design-system/blocks).

## For editors

### The visual page builder (recommended)

Clicking a page anywhere in the admin (the Pages list, breadcrumbs, search, **Create new**) opens it in the visual builder
(`src/proxy.ts` redirects `/admin/collections/pages/:id` to `/builder/:id`). You can also go to `/builder`.

| Area | What it does |
|---|---|
| **Top bar** | Back to the admin, page switcher (and **New page**), Desktop / Tablet / Mobile preview, undo/redo, save status, **Preview** (opens the draft in a new tab), **Save** and **Publish**. |
| **Canvas** | The real page with your site's header and footer. Click a section to select it. The selected section gets a toolbar: move up/down, duplicate, delete. Hover between sections for **+ Add section**. Desktop renders at 1280 px and scales to fit, so every device preview uses the real breakpoints. |
| **Inspector** (right) | **Content** and **Design** tabs for the selected section: text, images (media library with upload), buttons and links, icons, lists of items, rich text, layout cards, background swatches and spacing. With nothing selected it shows **Page settings**: title, URL and **Search & social** (SEO title and description with a Google preview, share image, hide from search). |
| **Left rail** | **Add section** (every section with its ready-made styles, plus Blank), **Layers** (drag to reorder) and **Page templates** (Landing, About, Pricing). |

- **Autosave:** changes are saved as a draft two seconds after you stop typing. Visitors only see a change after **Publish**.
- **Errors:** if a required field is missing, publishing stops, the section is selected and the field is highlighted.
- **Shortcuts:** Ctrl+S save · Ctrl+Z / Ctrl+Shift+Z undo/redo · Ctrl+D duplicate · Delete remove · Alt+↑/↓ move · Esc deselect.
  The keyboard icon at the bottom of the left rail lists them.
- The header and footer appear on the canvas for context. Edit them under **Admin → Site settings**.
- Rich text in the builder supports headings, bold, italic, underline, strikethrough, lists, quotes and links. Use
  the classic editor (link in Page settings) for version history.

### The classic editor

Open it from the builder's **Page settings → Open in the classic editor**, or at
`/admin/collections/pages/:id?classic=1`. The **Versions** tab works as before.


1. **Admin → Pages → Create new.** Enter a title. The slug (URL) fills itself in; use `home` for the homepage.
2. Click **Add Section**. Sections are grouped (Page headers, Content, Media, Marketing), each with a preview,
   and you can search by name.
3. Fill in the **Content** tab. Use the **Design** tab to choose the layout variant, background and spacing.
4. Open **Live Preview** (the eye icon) to see the page update as you type, at phone, tablet and desktop sizes.
5. Fill in the **SEO** tab (title, description, social image), then **Publish**.

Edits save automatically as a draft. Visitors keep seeing the published version until you publish again.
Both editors work on the same data, so you can switch between them at any time.

### Tips for good pages

- **Start with one Hero.** Its heading is the page's H1. If a page has no hero, the page title is shown instead.
- **Alternate backgrounds** (default → subtle → default → dark) to separate sections visually without dividers.
- **One primary button per section.** Use Outline / Ghost / Link styles for secondary actions.
- **Anchors:** give a section a Section ID such as `pricing`, then link a button to `#pricing` to jump to it.
- **Images:** upload at least 1600 px wide for heroes and backgrounds, and set the focal point so crops keep the
  subject in frame. Always write alt text that says what the image shows.
- The collapsed section list shows each section's heading and variant, e.g. `01 · Hero · Build beautiful pages… · Split`.
  Drag the handle to reorder, or use the `⋯` menu to duplicate, copy/paste between pages, or remove.

### Sections

| Section | Group | Variations |
|---|---|---|
| Hero | Page headers | Split (image beside text), Centred, Background image, Minimal; height and image side |
| Text | Content | Up to 4 columns (full, half, one/two thirds); narrow, default or wide width; optional button per column |
| Image & text | Content | Image left/right; rounded or framed image |
| Features | Content | Cards, Plain, Centred; 2/3/4 columns; 34 icons; optional link per item |
| FAQ | Content | Split (heading beside questions) or Stacked; adds FAQ structured data for search engines |
| Image | Media | Narrow, wide, container or full-bleed, with caption |
| Gallery | Media | 2/3/4 columns; landscape, square or portrait crops; captions |
| Call to action | Marketing | Banner, Split, Simple |
| Numbers | Marketing | Divided, Cards, Plain |
| Testimonials | Marketing | Grid or one Featured quote; avatars |
| Pricing | Marketing | Up to 4 plans; highlighted plan with badge; feature lists; footnote |
| Logos | Marketing | Logo row, optional greyscale |

Every section also has **Background** (Page background, Subtle, Brand colour, Dark), **Space above / below**
(None → Extra large) and **Section ID** (anchor).

### Menus

**Admin → Site settings → Header** sets the main menu (up to 8 links) and an optional call-to-action button.
**Footer** sets the tagline, link columns and copyright line (`{year}` is replaced with the current year).
Links can point to a page (stays correct if its slug changes) or to any URL, `#anchor`, `mailto:` or `tel:`.

### Sample content

`npm run seed` adds sample images, a designed **Home**, **About** and **Pricing** page and the menus. It skips
pages whose slug already exists and only fills menus that are empty, so it is safe to run on a site in use.

## For developers

### Where things live

```text
src/features/page-builder/
├── blocks/<name>/config.ts      # Payload block: fields, Design tab, admin group + preview image
├── blocks/<name>/component.tsx  # Server component that renders it
├── blocks/index.ts              # Order of sections in "Add Section"
├── render-blocks.tsx            # blockType → component
├── fields/                      # Shared fields: link(s), design tab, heading fields, icon
├── components/                  # BlockSection, CmsLink, CmsImage, RichText, SectionHeading, BlockIcon
├── admin/                       # Client components for the Payload admin (section and row labels)
├── block-summary.ts             # "Hero · Build beautiful… · Split" summaries (admin + builder)
└── sample/                      # Sample content used by /design-system/blocks and npm run seed
public/blocks/*.svg              # Section previews in the "Add Section" drawer

src/features/builder/            # Visual page builder (/builder/:id)
├── builder-app.tsx              # Shell: top bar, rails, autosave, shortcuts, section operations
├── canvas/                      # iframe canvas (real CSS breakpoints) with selection overlay
├── inspector/                   # Fields rendered from the block configs (Content / Design tabs)
├── panels/                      # Add section, Layers, Templates
└── lib/                         # Schema reader, history (undo/redo), REST client, Lexical ↔ HTML
src/app/(builder)/               # Builder route group: own light-theme root layout, login-protected
```

### Adding a section

1. Create `blocks/<name>/config.ts`. Start from a similar block: a `Content` tab plus
   `designTab({ fields: [...variant options] })`, `interfaceName`, `admin.group`, `admin.images.thumbnail` and
   `admin.components.Label` (the shared section header).
2. Add it to `blocks/index.ts`.
3. Create `component.tsx`. Wrap the output in `<BlockSection design={block.design}>` so background, spacing
   and anchor work, and use `SectionHeading`, `CmsLink` and `CmsImage`. Use design tokens only — the section
   background swaps them.
4. Add a case to `render-blocks.tsx` and a section name to `admin/block-row-label.tsx`.
5. Add a preview to `scripts/generate-block-thumbnails.mjs` (or drop a 480×320 SVG in `public/blocks/`).
6. Add sample content to `sample/content.ts` (`blockLibrary`) so it appears in `/design-system/blocks` and as
   ready-made styles in the builder's **Add section** panel. The builder's inspector is generated from the block
   config, so the new section is editable there automatically.
7. Run:

   ```bash
   npm run generate:types
   npm run generate:importmap
   npm run migrate:create -- add-<name>
   npm run validate
   ```

   The dev server applies schema changes on its own ("push" mode) and may ask you to confirm in the terminal
   when columns are removed. Commit the migration: production applies it on start.

### Rendering and caching

- Pages are server components, cached on first request (ISR) and refreshed when published (`revalidatePath`
  hooks), or at most every 5 minutes. Nothing is built ahead of time, so `next build` needs no database.
- **Live preview** uses Next draft mode via `/next/preview`, which only accepts a logged-in CMS user and a local
  path. In draft mode the page reads the latest draft and `RefreshRouteOnSave` re-renders it on each autosave.
- The first section's image is preloaded with high fetch priority (it is usually the LCP element).
- Rich text renders to plain HTML on the server; no editor code reaches public pages.

### Tests

`tests/page-builder.spec.ts` (section library, backgrounds, FAQ, pricing, anchors, SEO, preview security) and
`tests/admin.spec.ts` (Add Section drawer, section headers) run against the seeded test database. See README.
