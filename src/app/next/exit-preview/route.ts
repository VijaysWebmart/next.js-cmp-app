import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get('path') ?? '/'
  const path = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/'
  const draft = await draftMode()
  draft.disable()
  redirect(path)
}
