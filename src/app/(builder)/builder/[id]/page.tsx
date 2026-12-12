import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'

import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { siteConfig } from '@/config/site'
import { BuilderApp } from '@/features/builder/builder-app'
import type { PageSummary } from '@/features/builder/context'
import { SAMPLE_IMAGES, type SampleImageKey } from '@/features/page-builder/sample/media'
import type { Media } from '@/payload-types'
import { getPayloadClient } from '@/services/payload'
import type { RouteProps } from '@/types/common'

type Props = RouteProps<{ id: string }>

export const metadata: Metadata = { title: 'Edit page' }

/** Visual page builder for one page. Editors only; always reads the latest draft. */
export default async function BuilderPage({ params }: Props) {
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/builder/${id}`)}`)

  const page = await payload
    .findByID({ collection: 'pages', id: Number(id), draft: true, depth: 2, user, overrideAccess: false })
    .catch(() => null)
  if (!page) notFound()

  const [pageList, published, media] = await Promise.all([
    payload.find({
      collection: 'pages',
      draft: true,
      depth: 0,
      limit: 200,
      sort: 'title',
      user,
      overrideAccess: false,
      select: { title: true, slug: true, _status: true, createdAt: true, updatedAt: true },
    }),
    payload.count({
      collection: 'pages',
      where: { and: [{ id: { equals: page.id } }, { _status: { equals: 'published' } }] },
      user,
      overrideAccess: false,
    }),
    // Sample artwork uploaded by `npm run seed`, used by section presets and templates.
    payload.find({
      collection: 'media',
      depth: 0,
      limit: 100,
      user,
      overrideAccess: false,
      where: {
        or: Object.values(SAMPLE_IMAGES).map((image) => ({
          filename: { like: image.file.replace(/\.(png|webp)$/, '') },
        })),
      },
    }),
  ])

  const sampleMedia: Partial<Record<SampleImageKey, Media>> = {}
  for (const [key, image] of Object.entries(SAMPLE_IMAGES) as [SampleImageKey, (typeof SAMPLE_IMAGES)[SampleImageKey]][]) {
    const base = image.file.replace(/\.(png|webp)$/, '')
    const match = media.docs.find((doc) => doc.filename?.startsWith(base))
    if (match) sampleMedia[key] = match
  }

  const pages: PageSummary[] = pageList.docs.map((doc) => ({
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    _status: doc._status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }))

  return (
    <BuilderApp
      key={page.id}
      page={page}
      pages={pages}
      isLive={published.totalDocs > 0}
      siteName={siteConfig.name}
      sampleMedia={sampleMedia}
      header={<SiteHeader />}
      footer={<SiteFooter />}
    />
  )
}
