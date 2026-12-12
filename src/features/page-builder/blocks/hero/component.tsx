import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { HeroBlock } from '@/payload-types'

import { CmsImage, isMedia } from '../../components/cms-image'
import { CmsLinkGroup } from '../../components/cms-link'
import { BlockSection } from '../../components/section'

interface Props {
  block: HeroBlock
  /** True for the first block on the page: preloads the image for a faster LCP. */
  priority?: boolean
}

function Eyebrow({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null
  return (
    <p
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-full border bg-surface/70 px-3 py-1 text-sm font-medium text-muted-foreground shadow-xs backdrop-blur',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
      {text}
    </p>
  )
}

/** Optional customer quote under the hero buttons. */
function HeroQuote({ quote, className }: { quote: HeroBlock['quote']; className?: string }) {
  if (!quote?.text) return null
  return (
    <figure className={cn('mt-6 flex max-w-md items-start gap-4 border-t border-current/10 pt-6', className)}>
      {isMedia(quote.avatar) ? (
        <div className="relative size-11 shrink-0 overflow-hidden rounded-full ring-2 ring-surface">
          <CmsImage media={quote.avatar} fill sizes="44px" alt="" />
        </div>
      ) : null}
      <div className="grid gap-1.5">
        <blockquote className="text-pretty italic opacity-90">“{quote.text}”</blockquote>
        {quote.author ? <figcaption className="text-sm font-semibold">– {quote.author}</figcaption> : null}
      </div>
    </figure>
  )
}

const displayHeading = 'text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl'
const lead = 'text-lg text-pretty text-muted-foreground sm:text-xl'

export function HeroBlockComponent({ block, priority = false }: Props) {
  const { design } = block
  const hasMedia = isMedia(block.media)

  if (design.layout === 'minimal') {
    return (
      <BlockSection design={design} className="border-b">
        <Container size="md" className="grid gap-4">
          {block.eyebrow ? <p className="text-sm font-semibold tracking-wide text-primary">{block.eyebrow}</p> : null}
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{block.heading}</h1>
          {block.text ? <p className={cn(lead, 'max-w-2xl')}>{block.text}</p> : null}
          <CmsLinkGroup links={block.links} size="md" className="mt-2" />
        </Container>
      </BlockSection>
    )
  }

  if (design.layout === 'background') {
    return (
      <BlockSection
        design={{ ...design, scheme: 'dark' }}
        className={cn('flex items-center overflow-hidden', design.height === 'tall' && 'min-h-[min(85svh,56rem)]')}
      >
        {hasMedia ? (
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <CmsImage media={block.media} fill sizes="100vw" preload={priority} alt="" />
            <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/55 to-black/20" />
          </div>
        ) : null}
        <Container>
          <div className="grid max-w-2xl gap-6">
            <Eyebrow text={block.eyebrow} className="border-white/20 bg-white/10 text-white/90" />
            <h1 className={displayHeading}>{block.heading}</h1>
            {block.text ? <p className={cn(lead, 'text-white/85')}>{block.text}</p> : null}
            <CmsLinkGroup links={block.links} className="mt-2" />
            <HeroQuote quote={block.quote} className="text-white" />
          </div>
        </Container>
      </BlockSection>
    )
  }

  if (design.layout === 'centered') {
    return (
      <BlockSection design={design} className="overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-dot-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        />
        <Container size="md" className="grid justify-items-center gap-6 text-center">
          <Eyebrow text={block.eyebrow} />
          <h1 className={cn(displayHeading, 'max-w-4xl')}>{block.heading}</h1>
          {block.text ? <p className={cn(lead, 'max-w-2xl')}>{block.text}</p> : null}
          <CmsLinkGroup links={block.links} className="mt-2 justify-center" />
          <HeroQuote quote={block.quote} className="justify-center text-left" />
        </Container>
        {hasMedia ? (
          <Container className="mt-14 sm:mt-20">
            <div className="overflow-hidden rounded-2xl border bg-surface p-1.5 shadow-2xl shadow-primary/10 sm:p-2">
              <CmsImage
                media={block.media}
                sizes="(min-width: 1280px) 1216px, 100vw"
                preload={priority}
                className="rounded-xl"
              />
            </div>
          </Container>
        ) : null}
      </BlockSection>
    )
  }

  // Split (default)
  const mediaLeft = design.mediaPosition === 'left'
  return (
    <BlockSection design={design} className="overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-dot-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <Container className={cn('grid items-center gap-12 lg:gap-16', hasMedia && 'lg:grid-cols-2')}>
        <div className={cn('grid gap-6', hasMedia && mediaLeft && 'lg:order-last', !hasMedia && 'max-w-3xl')}>
          <Eyebrow text={block.eyebrow} />
          <h1 className={displayHeading}>{block.heading}</h1>
          {block.text ? <p className={cn(lead, 'max-w-xl')}>{block.text}</p> : null}
          <CmsLinkGroup links={block.links} className="mt-2" />
          <HeroQuote quote={block.quote} />
        </div>
        {hasMedia ? (
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--primary)_30%,transparent),transparent)] blur-2xl"
            />
            <div className="overflow-hidden rounded-2xl border bg-surface shadow-2xl shadow-primary/10">
              <CmsImage media={block.media} sizes="(min-width: 1024px) 50vw, 100vw" preload={priority} />
            </div>
          </div>
        ) : null}
      </Container>
    </BlockSection>
  )
}
