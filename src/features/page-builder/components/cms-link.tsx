import Link from 'next/link'
import type { ReactNode } from 'react'

import { buttonVariants } from '@/components/ui'
import { pagePath } from '@/features/pages/paths'
import { cn } from '@/lib/cn'
import type { CmsLink as CmsLinkData, CmsPlainLink, Page } from '@/payload-types'
import type { Size } from '@/types/common'

type LinkData = Partial<CmsLinkData> | Partial<CmsPlainLink>

/** Resolves a CMS link to an href. Returns null when the target page is missing or unpublished. */
export function resolveHref(link: LinkData | null | undefined): string | null {
  if (!link) return null
  if (link.type === 'custom') return link.url?.trim() || null
  const reference = link.reference as number | Page | null | undefined
  if (reference && typeof reference === 'object' && reference.slug) return pagePath(reference.slug)
  return null
}

export interface CmsLinkProps {
  link: LinkData | null | undefined
  /** Overrides the link's own appearance. */
  appearance?: CmsLinkData['appearance']
  size?: Size
  className?: string
  children?: ReactNode
}

/** Renders a CMS link as a button or text link. Internal links use next/link for prefetching. */
export function CmsLink({ link, appearance, size = 'md', className, children }: CmsLinkProps) {
  const href = resolveHref(link)
  if (!href || !link) return null

  const variant = appearance ?? ('appearance' in link ? link.appearance : null) ?? 'link'
  const classes =
    variant === 'link'
      ? cn('inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline', className)
      : buttonVariants({ variant, size, className })
  const content = children ?? link.label
  const external = /^(https?:|mailto:|tel:)/i.test(href)
  const newTabProps = link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}

  if (external || href.startsWith('#')) {
    return (
      <a href={href} className={classes} {...newTabProps}>
        {content}
      </a>
    )
  }

  return (
    <Link href={href} className={classes} {...newTabProps}>
      {content}
    </Link>
  )
}

export interface CmsLinkGroupProps {
  links?: { link: CmsLinkData; id?: string | null }[] | null
  size?: Size
  className?: string
}

export function CmsLinkGroup({ links, size = 'lg', className }: CmsLinkGroupProps) {
  if (!links?.length) return null
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      {links.map(({ link, id }, index) => (
        <CmsLink key={id ?? index} link={link} size={size} />
      ))}
    </div>
  )
}
