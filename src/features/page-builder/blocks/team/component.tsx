import { Globe } from 'lucide-react'
import Link from 'next/link'
import { Fragment } from 'react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { TeamBlock } from '@/payload-types'

import { Reveal } from '../../components/animate'
import { CmsImage, isMedia } from '../../components/cms-image'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

type Member = NonNullable<TeamBlock['members']>[number]
type Social = NonNullable<Member['socials']>[number]
type Platform = Social['platform']

const columns = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
} as const

function SocialIcon({ platform }: { platform: Platform }) {
  switch (platform) {
    case 'linkedin':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      )
    case 'twitter':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <path d="M18.244 2.25H21.552L14.325 10.51L22.827 21.75H16.17L10.956 14.933L4.99 21.75H1.68L9.41 12.915L1.254 2.25H8.08L12.793 8.481L18.244 2.25ZM17.083 19.77H18.916L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      )
    case 'github':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <path d="M12 2C6.477 2 2 6.484 2 12.017C2 16.442 4.865 20.197 8.839 21.522C9.339 21.613 9.521 21.305 9.521 21.041C9.521 20.805 9.512 20.02 9.508 19.193C6.726 19.798 6.139 18.011 6.139 18.011C5.684 16.854 5.028 16.547 5.028 16.547C4.121 15.926 5.097 15.939 5.097 15.939C6.101 16.01 6.629 16.97 6.629 16.97C7.521 18.5 8.97 18.058 9.541 17.801C9.631 17.155 9.889 16.713 10.175 16.463C7.954 16.21 5.62 15.352 5.62 11.519C5.62 10.427 6.01 9.534 6.649 8.834C6.546 8.581 6.203 7.562 6.747 6.183C6.747 6.183 7.586 5.914 9.497 7.21C10.294 6.988 11.15 6.877 12 6.873C12.85 6.877 13.706 6.988 14.504 7.21C16.413 5.914 17.251 6.183 17.251 6.183C17.796 7.562 17.453 8.581 17.35 8.834C17.991 9.534 18.379 10.427 18.379 11.519C18.379 15.362 16.041 16.207 13.813 16.455C14.172 16.765 14.492 17.376 14.492 18.311C14.492 19.651 14.48 20.731 14.48 21.041C14.48 21.307 14.66 21.618 15.168 21.521C19.138 20.193 22 16.44 22 12.017C22 6.484 17.523 2 12 2Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'youtube':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <path d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19ZM10 15V9L15.2 12L10 15Z" />
        </svg>
      )
    default:
      return <Globe aria-hidden="true" className="size-4" />
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function SocialLinks({ socials, className }: { socials?: Social[] | null; className?: string }) {
  if (!socials?.length) return null
  return (
    <div className={cn('flex items-center justify-center gap-3', className)}>
      {socials.map((item, idx) => (
        <Fragment key={item.id ?? idx}>
          {idx > 0 ? <div aria-hidden="true" className="h-5 w-px bg-border" /> : null}
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.platform} profile`}
            className="rounded-sm p-1 text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary"
          >
            <SocialIcon platform={item.platform} />
          </a>
        </Fragment>
      ))}
    </div>
  )
}

function MemberName({ member }: { member: Member }) {
  if (member.url) {
    return (
      <Link href={member.url} className="transition-colors hover:text-primary">
        {member.name}
      </Link>
    )
  }
  return <>{member.name}</>
}

export function TeamBlockComponent({ block }: { block: TeamBlock }) {
  const { design } = block
  const members = block.members ?? []
  const hoverOverlay = (design.style ?? 'hoverOverlay') === 'hoverOverlay'
  const hasHeading = Boolean(block.heading || block.intro)

  return (
    <BlockSection design={design} label={block.heading ?? 'Our team'}>
      <Container>
        <Reveal>
          <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        </Reveal>
        <ul className={cn('grid gap-6 lg:gap-8', hasHeading && 'mt-12 sm:mt-16', columns[design.columns ?? '3'])}>
          {members.map((member, index) => (
            <li key={member.id ?? index}>
              <Reveal delay={Math.min(index * 0.08, 0.5)}>
                {hoverOverlay ? (
                  <div className="group relative overflow-hidden rounded-[20px] border bg-surface p-3 shadow-xs">
                    <figure className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-muted">
                      {isMedia(member.photo) ? (
                        <CmsImage
                          media={member.photo}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center bg-primary/10 text-3xl font-semibold text-primary">
                          {initials(member.name)}
                        </div>
                      )}
                    </figure>
                    <div
                      className={cn(
                        'mx-auto w-[calc(100%-24px)] rounded-xl border bg-surface/95 p-5 text-center shadow-lg backdrop-blur-sm',
                        'transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        'relative -mt-10 z-10',
                        'lg:absolute lg:inset-x-5 lg:bottom-5 lg:mt-0 lg:w-auto lg:translate-y-6 lg:scale-95 lg:opacity-0',
                        'lg:group-hover:translate-y-0 lg:group-hover:scale-100 lg:group-hover:opacity-100',
                        'lg:group-focus-within:translate-y-0 lg:group-focus-within:scale-100 lg:group-focus-within:opacity-100',
                      )}
                    >
                      <h3 className="text-lg font-semibold tracking-tight">
                        <MemberName member={member} />
                      </h3>
                      {member.role ? <p className="mt-0.5 text-sm text-muted-foreground">{member.role}</p> : null}
                      <SocialLinks
                        socials={member.socials}
                        className="mt-3 transition-[opacity,transform] duration-400 lg:scale-90 lg:opacity-0 lg:group-hover:scale-100 lg:group-hover:opacity-100 lg:group-focus-within:scale-100 lg:group-focus-within:opacity-100"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col overflow-hidden rounded-[20px] border bg-surface p-3 shadow-xs">
                    <figure className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-muted">
                      {isMedia(member.photo) ? (
                        <CmsImage
                          media={member.photo}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center bg-primary/10 text-3xl font-semibold text-primary">
                          {initials(member.name)}
                        </div>
                      )}
                    </figure>
                    <div className="p-4 text-center">
                      <h3 className="text-lg font-semibold tracking-tight">
                        <MemberName member={member} />
                      </h3>
                      {member.role ? <p className="mt-0.5 text-sm text-muted-foreground">{member.role}</p> : null}
                      <SocialLinks socials={member.socials} className="mt-3" />
                    </div>
                  </div>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </BlockSection>
  )
}
