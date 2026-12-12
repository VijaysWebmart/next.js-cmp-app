import type { SelectField } from 'payload'

/** Icon names available to editors. Mapped to lucide-react components in components/icon.tsx. */
export const ICON_NAMES = [
  'sparkles',
  'zap',
  'rocket',
  'shield-check',
  'lock',
  'gauge',
  'trending-up',
  'chart-column',
  'layers',
  'layout-template',
  'palette',
  'pen-tool',
  'wand',
  'code',
  'workflow',
  'puzzle',
  'settings',
  'cloud',
  'globe',
  'smartphone',
  'search',
  'users',
  'handshake',
  'message-square',
  'heart',
  'star',
  'award',
  'lightbulb',
  'target',
  'clock',
  'circle-check',
  'mail',
  'phone',
  'map-pin',
] as const

export type IconName = (typeof ICON_NAMES)[number]

const toLabel = (name: string) => name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export function iconField(name = 'icon'): SelectField {
  return {
    name,
    type: 'select',
    options: ICON_NAMES.map((value) => ({ label: toLabel(value), value })),
    admin: { isClearable: true, width: '50%' },
  }
}
