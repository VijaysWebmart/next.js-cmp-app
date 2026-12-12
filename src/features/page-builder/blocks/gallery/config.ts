import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Gallery', plural: 'Galleries' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Media',
    images: { thumbnail: { url: '/blocks/gallery.svg', alt: 'Grid of images' } },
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
              name: 'images',
              type: 'array',
              minRows: 1,
              maxRows: 24,
              labels: { singular: 'Image', plural: 'Images' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                { name: 'media', type: 'upload', relationTo: 'media', required: true, label: 'Image' },
                { name: 'caption', type: 'text' },
              ],
            },
          ],
        },
        designTab({
          fields: [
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
                  admin: { width: '50%' },
                },
                {
                  name: 'aspect',
                  type: 'select',
                  label: 'Image shape',
                  defaultValue: 'landscape',
                  required: true,
                  options: [
                    { label: 'Landscape (4:3)', value: 'landscape' },
                    { label: 'Square', value: 'square' },
                    { label: 'Portrait (3:4)', value: 'portrait' },
                  ],
                  admin: { width: '50%' },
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
