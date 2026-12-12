import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { pagePath } from '@/features/pages/paths'

async function revalidate(paths: string[], logger: { debug: (arg: unknown) => void }) {
  // Hooks also run from the Payload CLI (seed, migrations) where Next's cache is unavailable.
  try {
    const { revalidatePath } = await import('next/cache')
    for (const path of new Set(paths)) {
      revalidatePath(path)
      // "/" is served by the /home route through a rewrite.
      if (path === '/') revalidatePath('/home')
    }
    revalidatePath('/sitemap.xml')
  } catch (error) {
    logger.debug({ msg: 'Skipped revalidation outside the Next.js runtime', error })
  }
}

/** Purges cached pages when a page is published, unpublished or its slug changes. Autosaved drafts are ignored. */
export const revalidatePage: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const isPublished = doc._status === 'published'
  const wasPublished = previousDoc?._status === 'published'
  if (!isPublished && !wasPublished) return doc

  const paths = [pagePath(doc.slug)]
  if (previousDoc?.slug && previousDoc.slug !== doc.slug) paths.push(pagePath(previousDoc.slug))
  await revalidate(paths, req.payload.logger)
  return doc
}

export const revalidatePageDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidate([pagePath(doc.slug)], req.payload.logger)
  return doc
}
