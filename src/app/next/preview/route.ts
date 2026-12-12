import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { getPayloadClient } from '@/services/payload'

/** Only same-site relative paths, to prevent open redirects. */
function safePath(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null
  return value
}

/** Turns on draft mode for logged-in CMS users, then shows the requested page (used by Live Preview). */
export async function GET(request: Request) {
  const path = safePath(new URL(request.url).searchParams.get('path'))
  if (!path) return new Response('Invalid preview path.', { status: 400 })

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new Response('Log in to the CMS to preview drafts.', { status: 403 })

  const draft = await draftMode()
  draft.enable()
  redirect(path)
}
