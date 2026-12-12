export const HOME_SLUG = 'home'

/** Public URL path for a page slug. The "home" page lives at "/". */
export function pagePath(slug: string | null | undefined): string {
  if (!slug || slug === HOME_SLUG) return '/'
  return `/${slug}`
}

/** URL that turns on draft mode and redirects to the page (used by Preview and Live Preview). */
export function getPreviewPath(path: string): string {
  return `/next/preview?path=${encodeURIComponent(path)}`
}
