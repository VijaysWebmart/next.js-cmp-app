import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'
import { iconField } from '../../fields/icon'
import { linkField, linksField } from '../../fields/link'

export const FeatureGridBlock: Block = {
  slug: 'featureGrid',
  interfaceName: 'FeatureGridBlock',
  labels: { singular: 'Features', plural: 'Feature grids' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: { thumbnail: { url: '/blocks/feature-grid.svg', alt: 'Grid of features with icons' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            ...headingFields(),
            {
              name: 'items',
              type: 'array',
              label: 'Features',
              minRows: 1,
              maxRows: 12,
              labels: { singular: 'Feature', plural: 'Features' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [{ name: 'title', type: 'text', required: true, admin: { width: '50%' } }, iconField()],
                },
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Card image (for Image cards layout)' },
                { name: 'text', type: 'textarea', admin: { rows: 2 } },
                { name: 'enableLink', type: 'checkbox', label: 'Add a "Learn more" link' },
                {
                  ...linkField({ appearance: false }),
                  admin: { hideGutter: true, condition: (_, s) => Boolean(s?.enableLink) },
                },
              ],
            },
            linksField({ label: 'Buttons below the features' }),
          ],
        },
        designTab({
          fields: [
            {
              name: 'layout',
              type: 'select',
              defaultValue: 'grid',
              required: true,
              options: [
                { label: 'Grid: equal columns', value: 'grid' },
                { label: 'Bento: mixed card sizes', value: 'bento' },
                { label: 'Image cards: rounded media cards', value: 'imageCards' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'columns',
                  type: 'select',
                  defaultValue: '3',
                  required: true,
                  options: [
                    { label: '2 columns', value: '2' },
                    { label: '3 columns', value: '3' },
                    { label: '4 columns', value: '4' },
                  ],
                  admin: { width: '50%', condition: (_, s) => s?.layout !== 'bento' },
                },
                {
                  name: 'style',
                  type: 'select',
                  label: 'Card style',
                  defaultValue: 'cards',
                  required: true,
                  options: [
                    { label: 'Cards', value: 'cards' },
                    { label: 'Plain', value: 'plain' },
                    { label: 'Centred', value: 'centered' },
                  ],
                  admin: { width: '50%', condition: (_, s) => s?.layout !== 'bento' },
                },
              ],
            },
            alignField,
          ],
        }),
      ],
    },
  ],
}
