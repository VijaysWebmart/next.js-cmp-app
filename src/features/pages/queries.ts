import { draftMode, headers } from 'next/headers'
import { cache } from 'react'

import { SLUG_PATTERN } from '@/lib/slugify'
import type { Page } from '@/payload-types'
import { getPayloadClient } from '@/services/payload'
import { queryWithBuildFallback } from '@/services/query'

import { HOME_SLUG } from './paths'

/** True only when draft mode is on AND the visitor is a logged-in CMS user. */
export const isPreviewing = cache(async (): Promise<boolean> => {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return false
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return Boolean(user)
})

/** Fetches a page by slug: the latest draft for editors in preview, otherwise the published version. */
export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  if (!SLUG_PATTERN.test(slug)) return null
  const draft = await isPreviewing()

  try {
    return await queryWithBuildFallback(
      `page "${slug}"`,
      async () => {
        const payload = await getPayloadClient()
        const result = await payload.find({
          collection: 'pages',
          where: draft ? { slug: { equals: slug } } : { slug: { equals: slug }, _status: { equals: 'published' } },
          draft,
          limit: 1,
          depth: 2,
          overrideAccess: draft,
          pagination: false,
        })
        return result.docs[0] ?? null
      },
      null,
    )
  } catch (error) {
    // Allow the homepage to render the built-in StarterHome when the database is offline.
    if (slug === HOME_SLUG) {
      console.error('[cms] Could not load the "home" page; using starter home.', error)
      return null
    }
    throw error
  }
})

/** Published slugs for the sitemap. */
export async function getPublishedPages(): Promise<Pick<Page, 'slug' | 'updatedAt' | 'meta'>[]> {
  return queryWithBuildFallback(
    'sitemap pages',
    async () => {
      const payload = await getPayloadClient()
      const result = await payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true, meta: { noIndex: true } },
        limit: 1000,
        depth: 0,
        pagination: false,
      })
      return result.docs
    },
    [],
  )
}
