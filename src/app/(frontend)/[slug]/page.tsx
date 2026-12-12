import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/features/pages/metadata'
import { PageView } from '@/features/pages/page-view'
import { HOME_SLUG, pagePath } from '@/features/pages/paths'
import { PreviewBanner } from '@/features/pages/preview-banner'
import { StarterHome } from '@/features/pages/starter-home'
import { getPageBySlug, isPreviewing } from '@/features/pages/queries'
import type { RouteProps } from '@/types/common'

/**
 * Every CMS page, including the homepage ("/" is rewritten to "/home" in next.config.ts).
 * Rendered on first request and cached — never at build time, so builds need no database —
 * then refreshed when the page is published, or at most every 5 minutes.
 */
export const revalidate = 300

type Props = RouteProps<{ slug: string }>

/** Empty list = nothing is built ahead of time, but each page is cached after its first request (ISR). */
export function generateStaticParams(): { slug: string }[] {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  return page ? pageMetadata(page) : {}
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) {
    // Until a "home" page is published, show a starter screen instead of a 404.
    if (slug === HOME_SLUG) return <StarterHome />
    notFound()
  }

  const preview = await isPreviewing()
  return (
    <>
      {preview ? <PreviewBanner path={pagePath(slug)} /> : null}
      <PageView page={page} preview={preview} />
    </>
  )
}
