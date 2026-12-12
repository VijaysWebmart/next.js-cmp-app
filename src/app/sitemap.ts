import type { MetadataRoute } from 'next'

import { siteConfig } from '@/config/site'
import { pagePath } from '@/features/pages/paths'
import { getPublishedPages } from '@/features/pages/queries'

/** Rendered per request so it never depends on the database being reachable at build time. */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getPublishedPages()
  const entries = pages
    .filter((page) => !page.meta?.noIndex)
    .map((page) => ({
      url: new URL(pagePath(page.slug), siteConfig.url).toString(),
      lastModified: page.updatedAt,
    }))

  if (!entries.some((entry) => entry.url === new URL('/', siteConfig.url).toString())) {
    entries.unshift({ url: new URL('/', siteConfig.url).toString(), lastModified: new Date().toISOString() })
  }
  return entries
}
