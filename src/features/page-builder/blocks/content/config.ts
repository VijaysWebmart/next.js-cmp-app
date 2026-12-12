import type { Block } from 'payload'

import { designTab } from '../../fields/design'
import { linkField } from '../../fields/link'

const ROW_LABEL = '/features/page-builder/admin/row-label#ColumnRowLabel'

export const ContentBlock: Block = {
  slug: 'content',
  interfaceName: 'ContentBlock',
  labels: { singular: 'Text', plural: 'Text sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: { thumbnail: { url: '/blocks/content.svg', alt: 'Rich text in one or more columns' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'columns',
              type: 'array',
              minRows: 1,
              maxRows: 4,
              labels: { singular: 'Column', plural: 'Columns' },
              admin: {
                description: 'One full-width column for articles; add columns for side-by-side text.',
                components: { RowLabel: ROW_LABEL },
              },
              fields: [
                {
                  name: 'size',
                  type: 'select',
                  label: 'Column width',
                  defaultValue: 'full',
                  required: true,
                  options: [
                    { label: 'Full width', value: 'full' },
                    { label: 'Half', value: 'half' },
                    { label: 'One third', value: 'oneThird' },
                    { label: 'Two thirds', value: 'twoThirds' },
                  ],
                },
                { name: 'richText', type: 'richText', label: 'Text' },
                { name: 'enableLink', type: 'checkbox', label: 'Add a button below the text' },
                {
                  ...linkField({ defaultAppearance: 'outline' }),
                  admin: { hideGutter: true, condition: (_, s) => Boolean(s?.enableLink) },
                },
              ],
            },
          ],
        },
        designTab({
          paddingTop: 'md',
          paddingBottom: 'md',
          fields: [
            {
              name: 'width',
              type: 'select',
              label: 'Content width',
              defaultValue: 'narrow',
              required: true,
              options: [
                { label: 'Reading width (best for articles)', value: 'narrow' },
                { label: 'Standard', value: 'default' },
                { label: 'Wide', value: 'wide' },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
