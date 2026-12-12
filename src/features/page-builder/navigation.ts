import type { CmsPlainLink } from '@/payload-types'
import type { NavItem } from '@/types/navigation'

import { resolveHref } from './components/cms-link'

/** Converts CMS links into nav items, dropping links whose target page is missing. */
export function toNavItems(rows: { link: CmsPlainLink; id?: string | null }[] | null | undefined): NavItem[] {
  return (rows ?? []).flatMap(({ link }) => {
    const href = resolveHref(link)
    return href ? [{ title: link.label, href, external: Boolean(link.newTab) }] : []
  })
}
