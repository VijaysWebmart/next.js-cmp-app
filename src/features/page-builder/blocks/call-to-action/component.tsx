import { Container } from '@/components/layout/container'
import type { CallToActionBlock } from '@/payload-types'

import { CmsLinkGroup } from '../../components/cms-link'
import { BlockSection } from '../../components/section'

export function CallToActionBlockComponent({ block }: { block: CallToActionBlock }) {
  const { design } = block
  const style = design.style ?? 'banner'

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
