import { cache } from 'react'

import type { Footer, Header } from '@/payload-types'

import { getPayloadClient } from './payload'

/**
 * Header and footer appear on every page, so a CMS outage must not take the site down:
 * errors are logged and the built-in navigation is used instead.
 */
async function safeGlobal<T>(slug: 'header' | 'footer'): Promise<T | null> {
  try {
    const payload = await getPayloadClient()
    return (await payload.findGlobal({ slug, depth: 1 })) as T
  } catch (error) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') {
      console.error(`[cms] Could not load the ${slug} global; using defaults.`, error)
    }
    return null
  }
}

export const getHeader = cache(() => safeGlobal<Header>('header'))
export const getFooter = cache(() => safeGlobal<Footer>('footer'))
