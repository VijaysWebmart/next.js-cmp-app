import { Check } from 'lucide-react'

import { Container } from '@/components/layout/container'
import type { CallToActionBlock } from '@/payload-types'

import { Reveal } from '../../components/animate'
import { CmsLinkGroup } from '../../components/cms-link'
import { BlockSection } from '../../components/section'
import { NewsletterForm } from './newsletter-form'

export function CallToActionBlockComponent({ block }: { block: CallToActionBlock }) {
  const { design } = block
  const style = design.style ?? 'banner'

  if (style === 'checklistBanner') {
    return (
      <BlockSection design={design} label={block.heading}>
        <Container>
          <Reveal>
            <div className="scheme-brand relative isolate overflow-hidden rounded-[20px] px-6 py-14 shadow-xl lg:px-11">
              <div
                aria-hidden="true"
                className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-foreground)_22%,transparent),transparent)]"
              />
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-8">
                <div className="max-w-lg space-y-6">
                  <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{block.heading}</h2>
                  {block.text ? <p className="text-pretty text-muted-foreground">{block.text}</p> : null}
                  <CmsLinkGroup links={block.links} />
                </div>
                {block.checklist?.length ? (
                  <ul className="space-y-4">
                    {block.checklist.map((point, index) => (
                      <li key={point.id ?? index} className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-foreground/20 text-brand-foreground">
                          <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                        </span>
                        <span>{point.text}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </Reveal>
        </Container>
      </BlockSection>
    )
  }

  if (style === 'newsletter') {
    return (
      <BlockSection design={design} label={block.heading}>
        <Container>
          <div className="flex flex-col items-center justify-between gap-10 lg:flex-row">
            <div className="max-w-xl space-y-3 text-center lg:text-left">
              <Reveal>
                <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{block.heading}</h2>
              </Reveal>
              {block.text ? (
                <Reveal delay={0.1}>
                  <p className="text-lg text-pretty text-muted-foreground">{block.text}</p>
                </Reveal>
              ) : null}
            </div>
            <div className="w-full max-w-md space-y-5">
              <Reveal delay={0.15}>
                <NewsletterForm
                  placeholder={block.emailPlaceholder || 'Enter your email'}
                  submitLabel={block.submitLabel || 'Get started'}
                />
              </Reveal>
              {block.checklist?.length ? (
                <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:justify-start">
                  {block.checklist.map((point, index) => (
                    <li key={point.id ?? index} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                        <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
                      </span>
                      <span>{point.text}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </Container>
      </BlockSection>
    )
  }

  if (style === 'split') {
    return (
      <BlockSection design={design} label={block.heading}>
        <Container>
          <div className="flex flex-col gap-8 rounded-2xl border bg-surface p-8 shadow-xs sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid max-w-2xl gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{block.heading}</h2>
              {block.text ? <p className="text-lg text-pretty text-muted-foreground">{block.text}</p> : null}
            </div>
            <CmsLinkGroup links={block.links} className="shrink-0" />
          </div>
        </Container>
      </BlockSection>
    )
  }

  if (style === 'simple') {
    return (
      <BlockSection design={design} label={block.heading}>
        <Container size="md" className="grid justify-items-center gap-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{block.heading}</h2>
          {block.text ? <p className="max-w-2xl text-lg text-pretty text-muted-foreground">{block.text}</p> : null}
          <CmsLinkGroup links={block.links} className="mt-4 justify-center" />
        </Container>
      </BlockSection>
    )
  }

  return (
    <BlockSection design={design} label={block.heading}>
      <Container>
        <div className="scheme-brand relative isolate overflow-hidden rounded-3xl px-6 py-14 text-center shadow-xl sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-foreground)_22%,transparent),transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-20 -z-10 size-96 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-foreground)_14%,transparent),transparent)]"
          />
          <div className="mx-auto grid max-w-2xl justify-items-center gap-4">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{block.heading}</h2>
            {block.text ? <p className="text-lg text-pretty text-muted-foreground">{block.text}</p> : null}
            <CmsLinkGroup links={block.links} className="mt-4 justify-center" />
          </div>
        </div>
      </Container>
    </BlockSection>
  )
}
