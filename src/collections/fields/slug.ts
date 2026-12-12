import type { TextField } from 'payload'

import { SLUG_PATTERN, slugify } from '@/lib/slugify'

/** Slug that fills itself from the title. Editors can still override it. */
export function slugField(sourceField = 'title'): TextField {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'The page URL. Leave empty to generate it from the title. Use "home" for the homepage.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const source = data?.[sourceField]
          return typeof source === 'string' ? slugify(source) : value
        },
      ],
    },
    validate: (value: unknown) =>
      typeof value === 'string' && SLUG_PATTERN.test(value)
        ? true
        : 'Use lowercase letters, numbers and single hyphens only.',
  }
}
