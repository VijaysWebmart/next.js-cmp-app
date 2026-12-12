import { siteConfig } from '@/config/site'

const dateFormatter = new Intl.DateTimeFormat(siteConfig.locale, { dateStyle: 'medium' })

/** Formats an ISO date string with the native Intl API (no Moment.js). */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

/** Splits plain text into paragraphs on blank lines. */
export function toParagraphs(text: string | null | undefined): string[] {
  if (!text) return []
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}
