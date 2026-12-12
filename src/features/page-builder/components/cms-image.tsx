import Image from 'next/image'

import { cn } from '@/lib/cn'
import type { Media } from '@/payload-types'

export type MediaValue = number | Media | null | undefined

export function isMedia(value: MediaValue): value is Media {
  return typeof value === 'object' && value !== null && typeof value.url === 'string'
}

interface BaseProps {
  media: MediaValue
  /** Responsive sizes hint for the browser, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string
  /** Preload for the largest above-the-fold image (LCP). */
  preload?: boolean
  className?: string
  alt?: string
}

interface FillProps extends BaseProps {
  /** Fill the parent (which must be positioned and sized). Honours the editor's focal point. */
  fill: true
}

interface IntrinsicProps extends BaseProps {
  fill?: false
  /** "responsive" stretches to the container width; "natural" leaves sizing to className (e.g. logos). */
  fit?: 'responsive' | 'natural'
}

/** next/image wrapper for Payload media: alt text, focal point and dimensions come from the CMS. */
export function CmsImage(props: FillProps | IntrinsicProps) {
  const { media, sizes, preload = false, className, alt } = props
  if (!isMedia(media) || !media.url) return null

  const altText = alt ?? media.alt ?? ''
  const objectPosition =
    typeof media.focalX === 'number' && typeof media.focalY === 'number'
      ? `${media.focalX}% ${media.focalY}%`
      : undefined

  if (props.fill) {
    return (
      <Image
        src={media.url}
        alt={altText}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? 'high' : undefined}
        className={cn('object-cover', className)}
        style={objectPosition ? { objectPosition } : undefined}
      />
    )
  }

  if (!media.width || !media.height) return null
  return (
    <Image
      src={media.url}
      alt={altText}
      width={media.width}
      height={media.height}
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? 'high' : undefined}
      className={cn(props.fit !== 'natural' && 'h-auto w-full', className)}
    />
  )
}
