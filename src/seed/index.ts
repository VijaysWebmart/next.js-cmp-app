/**
 * Seeds the CMS with sample media, three designed pages (Home, About, Pricing) and header/footer menus.
 * Safe to re-run: existing media (matched by filename) and pages (matched by slug) are left untouched.
 *
 *   npm run seed
 */
import path from 'node:path'
import config from '@payload-config'
import { getPayload } from 'payload'

import { samplePages } from '@/features/page-builder/sample/content'
import { SAMPLE_IMAGES, type SampleImageKey } from '@/features/page-builder/sample/media'

const payload = await getPayload({ config })
const log = (message: string) => payload.logger.info(`[seed] ${message}`)

// 1. Media ------------------------------------------------------------------
const mediaIds = new Map<SampleImageKey, number>()
for (const [key, image] of Object.entries(SAMPLE_IMAGES) as [SampleImageKey, (typeof SAMPLE_IMAGES)[SampleImageKey]][]) {
  const baseName = image.file.replace(/\.(png|webp)$/, '')
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { like: baseName } },
    limit: 1,
    depth: 0,
  })
  const found = existing.docs[0]
  if (found) {
    mediaIds.set(key, found.id)
    continue
  }
  const created = await payload.create({
    collection: 'media',
    data: { alt: image.alt },
    filePath: path.resolve('public/images/samples', image.file),
  })
  mediaIds.set(key, created.id)
  log(`uploaded ${image.file}`)
}

const media = (key: SampleImageKey) => {
  const id = mediaIds.get(key)
  if (!id) throw new Error(`Missing media for ${key}`)
  return id
}

// 2. Pages ------------------------------------------------------------------
const pageIds = new Map<string, number>()
for (const page of samplePages(media)) {
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: page.slug } },
    limit: 1,
    depth: 0,
    draft: true,
  })
  const found = existing.docs[0]
  if (found) {
    pageIds.set(page.slug, found.id)
    log(`page "/${page.slug}" already exists, skipped`)
    continue
  }
  const created = await payload.create({
    collection: 'pages',
    data: { ...page, _status: 'published' },
  })
  pageIds.set(page.slug, created.id)
  log(`created page "/${page.slug}"`)
}

const pageLink = (slug: string, label: string) => ({
  link: { type: 'reference' as const, reference: pageIds.get(slug), label },
})

// 3. Header & footer (only when still empty) ---------------------------------
const header = await payload.findGlobal({ slug: 'header', depth: 0 })
if (!header.navItems?.length) {
  await payload.updateGlobal({
    slug: 'header',
    data: {
      navItems: [pageLink('home', 'Home'), pageLink('about', 'About'), pageLink('pricing', 'Pricing')],
      enableCta: true,
      cta: { type: 'reference', reference: pageIds.get('pricing'), label: 'Get started', appearance: 'primary' },
    },
  })
  log('configured header menu')
}

const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
if (!footer.columns?.length) {
  await payload.updateGlobal({
    slug: 'footer',
    data: {
      tagline: 'Designed sections, live preview and built-in SEO for content teams.',
      columns: [
        {
          title: 'Product',
          links: [
            { link: { type: 'custom', url: '/#features', label: 'Features' } },
            pageLink('pricing', 'Pricing'),
          ],
        },
        { title: 'Company', links: [pageLink('about', 'About')] },
      ],
      copyright: '© {year} Next.js CMS. All rights reserved.',
    },
  })
  log('configured footer')
}

log('done')
process.exit(0)
