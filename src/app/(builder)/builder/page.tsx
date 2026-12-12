import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { HOME_SLUG } from '@/features/pages/paths'
import { getPayloadClient } from '@/services/payload'

/** /builder opens the homepage (or the first page) in the builder. */
export default async function BuilderIndex() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login?redirect=%2Fbuilder')

  const { docs } = await payload.find({
    collection: 'pages',
    draft: true,
    depth: 0,
    limit: 1,
    sort: 'createdAt',
    user,
    overrideAccess: false,
    where: { slug: { equals: HOME_SLUG } },
    select: { slug: true },
  })
  const first =
    docs[0] ??
    (await payload.find({ collection: 'pages', draft: true, depth: 0, limit: 1, sort: 'createdAt', user, overrideAccess: false, select: { slug: true } }))
      .docs[0]

  redirect(first ? `/builder/${first.id}` : '/admin/collections/pages/create')
}
