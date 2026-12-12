export interface SampleRow {
  id: string
  title: string
  author: string | null
  status: 'published' | 'draft' | 'archived'
  updatedAt: string | null
}

/** Mix of short, long and missing values to exercise layout edge cases. */
export const sampleRows: SampleRow[] = [
  { id: '1', title: 'Home', author: 'Alex', status: 'published', updatedAt: '2026-11-28T10:00:00Z' },
  {
    id: '2',
    title:
      'A considerably longer page title that should wrap gracefully instead of breaking the table layout on small screens',
    author: 'Jordan Rivera-Montgomery',
    status: 'draft',
    updatedAt: '2026-12-02T09:30:00Z',
  },
  { id: '3', title: 'About', author: null, status: 'archived', updatedAt: null },
]

export const statusTone = {
  published: 'success',
  draft: 'warning',
  archived: 'neutral',
} as const
