import { ArrowRight, Clock } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { ArticlesBlock } from '@/payload-types'

import { CmsImage, isMedia } from '../../components/cms-image'
import { CmsLinkGroup, resolveHref } from '../../components/cms-link'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

type Article = NonNullable<ArticlesBlock['items']>[number]

// Fixed locale and UTC so server and browser render the same text.
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

function Meta({ article, className }: { article: Article; className?: string }) {
  const date = article.date ? new Date(article.date) : null
  const parts: ReactNode[] = []
  if (article.category) {
    parts.push(
      <span key="category" className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
        {article.category}
      </span>,
    )
  }
  if (date && !Number.isNaN(date.getTime())) {
    parts.push(
      <time key="date" dateTime={date.toISOString().slice(0, 10)}>
        {dateFormat.format(date)}
      </time>,
    )
  }
  if (article.readingTime) {
    parts.push(
      <span key="time" className="inline-flex items-center gap-1">
        <Clock aria-hidden="true" className="size-3.5" />
        {article.readingTime}
      </span>,
    )
  }
  if (!parts.length) return null
  return <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground', className)}>{parts}</p>
}

/** The title is the card's only link; it covers the whole card (stretched link). */
function TitleLink({ article, className }: { article: Article; className?: string }) {
  const href = resolveHref(article.link)
  const classes = cn(
    'rounded-sm text-balance after:absolute after:inset-0 after:rounded-[inherit] hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    className,
  )
  if (!href) return <span className={className}>{article.title}</span>
  const newTab = article.link?.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return /^(https?:|mailto:|tel:|#)/i.test(href) ? (
    <a href={href} className={classes} {...newTab}>
      {article.title}
    </a>
  ) : (
    <Link href={href} className={classes} {...newTab}>
      {article.title}
    </Link>
  )
}

function ReadMore({ article }: { article: Article }) {
  if (!resolveHref(article.link)) return null
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
      {article.link?.label || 'Read more'}
      <ArrowRight className="size-4 transition-transform group-hover/article:translate-x-0.5" />
    </span>
  )
}

const cardClass =
  'group/article relative isolate flex overflow-hidden rounded-2xl border bg-surface shadow-xs transition-shadow focus-within:shadow-md hover:shadow-md'

function Card({ article, size }: { article: Article; size: 'large' | 'medium' }) {
  return (
    <article className={cn(cardClass, 'flex-col')}>
      {isMedia(article.image) ? (
        <div className={cn('relative overflow-hidden bg-muted', size === 'large' ? 'aspect-16/9' : 'aspect-16/10')}>
          <CmsImage
            media={article.image}
            fill
            sizes={size === 'large' ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
            className="transition-transform duration-500 group-hover/article:scale-[1.03]"
          />
        </div>
      ) : null}
      <div className={cn('flex flex-1 flex-col gap-3', size === 'large' ? 'p-6 sm:p-8' : 'p-6')}>
        <Meta article={article} />
        <h3 className={cn('font-semibold tracking-tight', size === 'large' ? 'text-2xl sm:text-3xl' : 'text-xl')}>
          <TitleLink article={article} />
        </h3>
        {article.excerpt ? <p className="line-clamp-3 text-pretty text-muted-foreground">{article.excerpt}</p> : null}
        <div className="mt-auto pt-2">
          <ReadMore article={article} />
        </div>
      </div>
    </article>
  )
}

function Row({ article }: { article: Article }) {
  return (
    <article className={cn(cardClass, 'items-stretch')}>
      {isMedia(article.image) ? (
        <div className="relative w-28 shrink-0 overflow-hidden bg-muted sm:w-40">
          <CmsImage
            media={article.image}
            fill
            sizes="160px"
            className="transition-transform duration-500 group-hover/article:scale-[1.04]"
          />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
        <Meta article={article} className="text-xs" />
        <h3 className="text-lg font-semibold tracking-tight">
          <TitleLink article={article} />
        </h3>
        <div className="mt-auto">
          <ReadMore article={article} />
        </div>
      </div>
    </article>
  )
}

export function ArticlesBlockComponent({ block }: { block: ArticlesBlock }) {
  const { design } = block
  const items = block.items ?? []
  const featured = design.layout !== 'grid' && items.length > 1
  const [first, ...rest] = items

  return (
    <BlockSection design={design} label={block.heading}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <div className={cn((block.heading || block.intro) && 'mt-12 sm:mt-16')}>
          {featured && first ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Card article={first} size="large" />
              </div>
              <div className="grid content-start gap-4 lg:col-span-5">
                {rest.map((article, index) => (
                  <Row key={article.id ?? index} article={article} />
                ))}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'grid gap-6',
                items.length > 1 && 'sm:grid-cols-2',
                items.length > 2 && 'lg:grid-cols-3',
              )}
            >
              {items.map((article, index) => (
                <Card key={article.id ?? index} article={article} size="medium" />
              ))}
            </div>
          )}
        </div>
        <CmsLinkGroup
          links={block.links}
          size="md"
          className={cn('mt-10 sm:mt-12', design.align !== 'left' && 'justify-center')}
        />
      </Container>
    </BlockSection>
  )
}
