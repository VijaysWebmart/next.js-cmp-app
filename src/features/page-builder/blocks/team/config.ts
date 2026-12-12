import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'

export const TeamBlock: Block = {
  slug: 'team',
  interfaceName: 'TeamBlock',
  labels: { singular: 'Team', plural: 'Team sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: { thumbnail: { url: '/blocks/team.svg', alt: 'Team grid with hover-reveal profile cards' } },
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
              name: 'members',
              type: 'array',
              label: 'Team members',
              minRows: 1,
              maxRows: 12,
              labels: { singular: 'Member', plural: 'Members' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
                    { name: 'role', type: 'text', admin: { width: '50%', placeholder: 'CEO & Founder' } },
                  ],
                },
                { name: 'photo', type: 'upload', relationTo: 'media', label: 'Portrait' },
                { name: 'url', type: 'text', label: 'Profile URL (optional)', admin: { placeholder: '/team/alex-morgan' } },
                {
                  name: 'socials',
                  type: 'array',
                  label: 'Social links',
                  maxRows: 6,
                  labels: { singular: 'Social link', plural: 'Social links' },
                  admin: { initCollapsed: true },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'platform',
                          type: 'select',
                          required: true,
                          defaultValue: 'linkedin',
                          options: [
                            { label: 'LinkedIn', value: 'linkedin' },
                            { label: 'X / Twitter', value: 'twitter' },
                            { label: 'GitHub', value: 'github' },
                            { label: 'Instagram', value: 'instagram' },
                            { label: 'YouTube', value: 'youtube' },
                            { label: 'Website', value: 'website' },
                          ],
                          admin: { width: '40%' },
                        },
                        { name: 'url', type: 'text', required: true, admin: { width: '60%', placeholder: 'https://...' } },
                      ],
                    },
                  ],
                },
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
                  name: 'style',
                  type: 'select',
                  label: 'Card style',
                  defaultValue: 'hoverOverlay',
                  required: true,
                  options: [
                    { label: 'Hover overlay: floating card on hover', value: 'hoverOverlay' },
                    { label: 'Cards: static info below portrait', value: 'cards' },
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
