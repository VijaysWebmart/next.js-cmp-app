import type { Metadata } from 'next'

import { isMedia } from '@/features/page-builder/components/cms-image'
import type { Page } from '@/payload-types'

import { pagePath } from './paths'

export function pageMetadata(page: Page): Metadata {
  const title = page.meta?.title || page.title
  const description = page.meta?.description || undefined
  const image = isMedia(page.meta?.image) ? page.meta.image : null
  const ogImage = image?.sizes?.og?.url ?? image?.url

  return {
    title: page.slug === 'home' ? { absolute: title } : title,
    description,
    alternates: { canonical: pagePath(page.slug) },
    robots: page.meta?.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: pagePath(page.slug),
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: image?.alt ?? '' }] : undefined,
    },
  }
}
