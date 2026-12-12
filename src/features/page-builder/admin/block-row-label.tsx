'use client'

import { useRowLabel } from '@payloadcms/ui'

import { BLOCK_NAMES, type BlockRow, blockSummary, blockVariant } from '../block-summary'

/*
 * Header of each section in the page editor: "01 · Hero · Build beautiful pages… · Split, dark".
 * Lets editors scan and reorder a long page without expanding every section.
 */
export function BlockRowLabel() {
  const { data, rowNumber } = useRowLabel<BlockRow>()
  const row = data ?? {}
  const title = blockSummary(row)
  const meta = blockVariant(row)
  const short = title && title.length > 70 ? `${title.slice(0, 68)}…` : title

  return (
    <span className="pb-row-label">
      <span className="pb-row-label__number">{String((rowNumber ?? 0) + 1).padStart(2, '0')}</span>
      <span className="pb-row-label__type">{BLOCK_NAMES[row.blockType ?? ''] ?? 'Section'}</span>
      <span className={short ? 'pb-row-label__title' : 'pb-row-label__title pb-row-label__title--empty'}>
        {short ?? 'No heading yet'}
      </span>
      {meta ? <span className="pb-row-label__meta">{meta}</span> : null}
    </span>
  )
}
