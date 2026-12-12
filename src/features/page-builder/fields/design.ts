import type { Field, Tab } from 'payload'

export const SCHEMES = ['default', 'muted', 'brand', 'dark'] as const
export type Scheme = (typeof SCHEMES)[number]

export const SPACINGS = ['none', 'sm', 'md', 'lg', 'xl'] as const
export type Spacing = (typeof SPACINGS)[number]

const spacingOptions = [
  { label: 'None', value: 'none' },
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' },
  { label: 'Extra large', value: 'xl' },
]

interface DesignTabOptions {
  /** Block-specific layout options, shown above the shared section settings. */
  fields?: Field[]
  scheme?: Scheme
  paddingTop?: Spacing
  paddingBottom?: Spacing
}

/** "Design" tab shared by every block: layout options + background, spacing and anchor. */
export function designTab({
  fields = [],
  scheme = 'default',
  paddingTop = 'lg',
  paddingBottom = 'lg',
}: DesignTabOptions = {}): Tab {
  return {
    name: 'design',
    label: 'Design',
    description: 'Layout, colours and spacing for this section.',
    fields: [
      ...fields,
      {
        type: 'row',
        fields: [
          {
            name: 'scheme',
            type: 'select',
            label: 'Background',
            defaultValue: scheme,
            required: true,
            options: [
              { label: 'Page background', value: 'default' },
              { label: 'Subtle', value: 'muted' },
              { label: 'Brand colour', value: 'brand' },
              { label: 'Dark', value: 'dark' },
            ],
            admin: { width: '33%' },
          },
          {
            name: 'paddingTop',
            type: 'select',
            label: 'Space above',
            defaultValue: paddingTop,
            required: true,
            options: spacingOptions,
            admin: { width: '33%' },
          },
          {
            name: 'paddingBottom',
            type: 'select',
            label: 'Space below',
            defaultValue: paddingBottom,
            required: true,
            options: spacingOptions,
            admin: { width: '33%' },
          },
        ],
      },
      {
        name: 'anchor',
        type: 'text',
        label: 'Section ID',
        admin: {
          description: 'Optional. Lets buttons jump here, e.g. "pricing" → link to #pricing.',
          placeholder: 'pricing',
        },
        validate: (value: unknown) =>
          !value || (typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value))
            ? true
            : 'Lowercase letters, numbers and hyphens; start with a letter.',
      },
    ],
  }
}

/** Shared "section heading" fields: eyebrow, heading and intro. */
export function headingFields({ requiredHeading = false }: { requiredHeading?: boolean } = {}): Field[] {
  return [
    {
      name: 'eyebrow',
      type: 'text',
      admin: { description: 'Small label above the heading (optional).', placeholder: 'Features' },
    },
    { name: 'heading', type: 'text', required: requiredHeading },
    { name: 'intro', type: 'textarea', admin: { rows: 2 } },
  ]
}

export const alignField: Field = {
  name: 'align',
  type: 'radio',
  label: 'Heading alignment',
  defaultValue: 'center',
  options: [
    { label: 'Centre', value: 'center' },
    { label: 'Left', value: 'left' },
  ],
  admin: { layout: 'horizontal' },
}
