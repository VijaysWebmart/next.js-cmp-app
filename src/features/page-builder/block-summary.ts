/**
 * Human-readable summaries of page-builder sections ("Hero · Build beautiful pages… · Split"),
 * shared by the Payload admin row headers and the visual page builder. Client-safe.
 */
export type BlockRow = Record<string, unknown> & {
  blockType?: string
  blockName?: string | null
  design?: Record<string, unknown> | null
}

export const BLOCK_NAMES: Record<string, string> = {
  hero: 'Hero',
  content: 'Text',
  mediaContent: 'Image & text',
  featureGrid: 'Features',
  featureAccordion: 'Feature accordion',
  articles: 'Articles',
  faq: 'FAQ',
  mediaBlock: 'Image',
  gallery: 'Gallery',
  callToAction: 'Call to action',
  stats: 'Numbers',
  testimonials: 'Testimonials',
  pricing: 'Pricing',
  team: 'Team',
  logoCloud: 'Logos',
}

const VARIANT_LABELS: Record<string, string> = {
  split: 'Split',
  centered: 'Centred',
  background: 'Background image',
  minimal: 'Minimal',
  banner: 'Banner',
  simple: 'Simple',
  cards: 'Cards',
  plain: 'Plain',
  divided: 'Divided',
  grid: 'Grid',
  featured: 'Featured',
  stacked: 'Stacked',
  narrow: 'Narrow',
  wide: 'Wide',
  container: 'Container',
  full: 'Full width',
  bento: 'Bento',
  ticker: 'Ticker',
  imageCards: 'Image cards',
  hoverOverlay: 'Hover overlay',
  checklistBanner: 'Checklist banner',
  newsletter: 'Newsletter',
  marquee: 'Marquee',
}

const SCHEME_LABELS: Record<string, string> = { muted: 'subtle background', dark: 'dark', brand: 'brand colour' }

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

function items(row: BlockRow, key: string): Record<string, unknown>[] {
  const value = row[key]
  return Array.isArray(value) ? (value as Record<string, unknown>[]) : []
}

/** First text found in a Lexical value, for "Text" sections that have no heading field. */
function firstText(node: unknown): string | undefined {
  if (!node || typeof node !== 'object') return undefined
  const record = node as { text?: unknown; children?: unknown; root?: unknown }
  if (typeof record.text === 'string' && record.text.trim()) return record.text.trim()
  const children = Array.isArray(record.children) ? record.children : record.root ? [record.root] : []
  for (const child of children) {
    const found = firstText(child)
    if (found) return found
  }
  return undefined
}

export function blockSummary(row: BlockRow): string | undefined {
  const heading = text(row.blockName) ?? text(row.heading)
  if (heading) return heading
  switch (row.blockType) {
    case 'content':
      return firstText(items(row, 'columns')[0]?.richText)
    case 'mediaBlock':
      return text(row.caption)
    case 'stats':
      return items(row, 'items')
        .map((item) => [text(item.value), text(item.label)].filter(Boolean).join(' '))
        .filter(Boolean)
        .join(' · ')
    case 'testimonials': {
      const first = items(row, 'items')[0]
      return text(first?.name) ? `Quote by ${text(first?.name)}` : undefined
    }
    case 'pricing':
      return items(row, 'plans')
        .map((plan) => text(plan.name))
        .filter(Boolean)
        .join(' / ')
    case 'articles':
    case 'featureAccordion':
      return items(row, 'items')
        .map((item) => text(item.title))
        .filter(Boolean)
        .join(' · ')
    case 'logoCloud':
      return items(row, 'logos')
        .map((logo) => text(logo.name))
        .filter(Boolean)
        .join(', ')
    default:
      return undefined
  }
}

export function blockVariant(row: BlockRow): string | undefined {
  const design = row.design ?? {}
  const kind = [design.layout, design.style, design.size].map((value) => VARIANT_LABELS[String(value)]).find(Boolean)
  const scheme = SCHEME_LABELS[String(design.scheme)]
  const parts = [kind, scheme].filter(Boolean) as string[]
  if (!parts.length) return undefined
  const joined = parts.join(', ')
  return joined.charAt(0).toUpperCase() + joined.slice(1)
}
