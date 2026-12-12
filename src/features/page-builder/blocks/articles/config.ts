import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'
import { linkField, linksField } from '../../fields/link'

/** Hand-picked article / blog / resource cards. */
export const ArticlesBlock: Block = {
  slug: 'articles',
  interfaceName: 'ArticlesBlock',
  labels: { singular: 'Articles', plural: 'Article sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/articles.svg', alt: 'Featured article beside a list of articles' } },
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
              label: 'Articles',
              minRows: 1,
              maxRows: 6,
              labels: { singular: 'Article', plural: 'Articles' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'excerpt', type: 'textarea', admin: { rows: 2, description: 'One or two sentences.' } },
                { name: 'image', type: 'upload', relationTo: 'media' },
                {
                  type: 'row',
                  fields: [
                    { name: 'category', type: 'text', admin: { width: '50%', placeholder: 'Guides' } },
                    {
                      name: 'date',
                      type: 'date',
                      admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
                    },
                  ],
                },
                {
                  name: 'readingTime',
                  type: 'text',
                  label: 'Reading time',
                  admin: { placeholder: '5 min read' },
                },
                linkField({ appearance: false, label: 'Read more link' }),
              ],
            },
            linksField({ label: 'Button below the articles', maxRows: 1 }),
          ],
        },
        designTab({
          fields: [
            {
              name: 'layout',
              type: 'select',
              defaultValue: 'featured',
              required: true,
              options: [
                { label: 'Featured: first article large, others listed beside it', value: 'featured' },
                { label: 'Grid: equal cards in columns', value: 'grid' },
              ],
            },
            alignField,
          ],
        }),
      ],
    },
  ],
}
