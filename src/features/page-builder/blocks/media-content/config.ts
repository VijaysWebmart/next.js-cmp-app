import type { Block } from 'payload'

import { designTab } from '../../fields/design'
import { linksField } from '../../fields/link'

export const MediaContentBlock: Block = {
  slug: 'mediaContent',
  interfaceName: 'MediaContentBlock',
  labels: { singular: 'Image & text', plural: 'Image & text sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: { thumbnail: { url: '/blocks/media-content.svg', alt: 'Image beside heading, text and buttons' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'media', type: 'upload', label: 'Image', relationTo: 'media', required: true },
            { name: 'eyebrow', type: 'text' },
            { name: 'heading', type: 'text', required: true },
            { name: 'richText', type: 'richText', label: 'Text' },
            {
              name: 'checklist',
              type: 'array',
              label: 'Checklist',
              maxRows: 8,
              labels: { singular: 'Point', plural: 'Points' },
              admin: {
                description: 'Short points shown with a tick, in two columns from four points.',
                initCollapsed: true,
                components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' },
              },
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            linksField(),
          ],
        },
        designTab({
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'mediaPosition',
                  type: 'radio',
                  label: 'Image side',
                  defaultValue: 'left',
                  options: [
                    { label: 'Left', value: 'left' },
                    { label: 'Right', value: 'right' },
                  ],
                  admin: { layout: 'horizontal', width: '50%' },
                },
                {
                  name: 'mediaStyle',
                  type: 'radio',
                  label: 'Image style',
                  defaultValue: 'rounded',
                  options: [
                    { label: 'Rounded', value: 'rounded' },
                    { label: 'Framed', value: 'framed' },
                  ],
                  admin: { layout: 'horizontal', width: '50%' },
                },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
