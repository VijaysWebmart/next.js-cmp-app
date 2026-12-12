import type { ArrayField, Field, GroupField } from 'payload'

export const LINK_APPEARANCES = ['primary', 'secondary', 'outline', 'ghost', 'link'] as const
export type LinkAppearance = (typeof LINK_APPEARANCES)[number]

const SAFE_URL = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i

const appearanceOptions = [
  { label: 'Primary button', value: 'primary' },
  { label: 'Secondary button', value: 'secondary' },
  { label: 'Outline button', value: 'outline' },
  { label: 'Ghost button', value: 'ghost' },
  { label: 'Text link', value: 'link' },
]

interface LinkFieldOptions {
  name?: string
  label?: string | false
  /** Show the button style picker. */
  appearance?: boolean
  defaultAppearance?: LinkAppearance
}

/** A link to a CMS page or a custom URL, with label, style and new-tab option. */
export function linkField({
  name = 'link',
  label = 'Link',
  appearance = true,
  defaultAppearance = 'primary',
}: LinkFieldOptions = {}): GroupField {
  const fields: Field[] = [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'radio',
          label: 'Link to',
          defaultValue: 'reference',
          options: [
            { label: 'A page', value: 'reference' },
            { label: 'Custom URL', value: 'custom' },
          ],
          admin: { layout: 'horizontal', width: '50%' },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          label: 'Open in a new tab',
          admin: { width: '50%', style: { alignSelf: 'flex-end' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: { width: '50%', placeholder: 'e.g. Get started' },
        },
        {
          name: 'reference',
          type: 'relationship',
          label: 'Page',
          relationTo: 'pages',
          required: true,
          maxDepth: 1,
          admin: { width: '50%', condition: (_, siblingData) => siblingData?.type !== 'custom' },
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          required: true,
          admin: {
            width: '50%',
            placeholder: '/contact, #pricing or https://…',
            condition: (_, siblingData) => siblingData?.type === 'custom',
          },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
            if (siblingData?.type !== 'custom') return true
            if (typeof value !== 'string' || !value.trim()) return 'Enter a URL.'
            return SAFE_URL.test(value.trim())
              ? true
              : 'Start with /, #, https://, mailto: or tel:'
          },
        },
      ],
    },
  ]

  if (appearance) {
    fields.push({
      name: 'appearance',
      type: 'select',
      label: 'Style',
      defaultValue: defaultAppearance,
      options: appearanceOptions,
      admin: { width: '50%' },
    })
  }

  return {
    name,
    label,
    type: 'group',
    interfaceName: appearance ? 'CmsLink' : 'CmsPlainLink',
    admin: { hideGutter: true },
    fields,
  }
}

interface LinksFieldOptions {
  name?: string
  label?: string
  maxRows?: number
}

/** Array of button links (e.g. hero and call-to-action buttons). */
export function linksField({ name = 'links', label = 'Buttons', maxRows = 2 }: LinksFieldOptions = {}): ArrayField {
  return {
    name,
    label,
    type: 'array',
    maxRows,
    labels: { singular: 'Button', plural: 'Buttons' },
    admin: {
      initCollapsed: true,
      components: { RowLabel: '/features/page-builder/admin/row-label#LinkRowLabel' },
    },
    fields: [linkField({ name: 'link', label: false })],
  }
}
