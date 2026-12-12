import { NextResponse, type NextRequest } from 'next/server'

/**
 * Pages open in the visual page builder. Every admin link to a page's edit screen
 * (list rows, breadcrumbs, search, "after create") goes to /builder/:id instead.
 * The classic Payload form stays available with ?classic=1 (linked from the builder),
 * and the Versions / API tabs are untouched.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const match = /^\/admin\/collections\/pages\/(\d+)\/?$/.exec(pathname)
  if (!match || searchParams.has('classic')) return NextResponse.next()
  return NextResponse.redirect(new URL(`/builder/${match[1]}`, request.url))
}

export const config = {
  matcher: '/admin/collections/pages/:id',
}
