'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import Link from 'next/link'

const buttonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.375rem',
  height: '2.25rem',
  padding: '0 0.875rem',
  borderRadius: 'var(--style-radius-s)',
  background: '#2563eb',
  color: '#fff',
  fontWeight: 500,
  fontSize: '0.8125rem',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
} as const

/** "Open page builder" button in the page edit view (before Save / Publish). */
export function OpenBuilderButton() {
  const { id } = useDocumentInfo()
  if (!id) return null
  return (
    <Link href={`/builder/${id}`} style={buttonStyle}>
      Open page builder
    </Link>
  )
}

/** Banner above the pages list pointing editors to the visual builder. */
export function BuilderBanner() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
        margin: '0 0 1.5rem',
        padding: '1rem 1.25rem',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 'var(--style-radius-m)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <div>
        <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Visual page builder</strong>
        <span style={{ color: 'var(--theme-elevation-600)' }}>
          Click sections to edit them, preview on phone and tablet, and publish when you are happy.
        </span>
      </div>
      <Link href="/builder" style={buttonStyle}>
        Open page builder
      </Link>
    </div>
  )
}
