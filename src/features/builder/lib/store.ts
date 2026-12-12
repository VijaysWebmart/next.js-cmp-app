'use client'

import { useCallback, useReducer } from 'react'

import type { PageBlock } from '@/features/page-builder/render-blocks'
import type { Page } from '@/payload-types'

/** The part of a page the builder edits. */
export interface PageDraft {
  title: string
  slug: string
  meta: NonNullable<Page['meta']>
  layout: PageBlock[]
}

interface HistoryState {
  past: PageDraft[]
  present: PageDraft
  future: PageDraft[]
  /** Consecutive edits with the same key (typing in one field) collapse into one undo step. */
  lastKey?: string
  lastAt: number
}

type Action =
  | { type: 'edit'; recipe: (draft: PageDraft) => PageDraft; key?: string; now: number }
  | { type: 'undo' }
  | { type: 'redo' }

const LIMIT = 100
const COALESCE_MS = 1200

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case 'edit': {
      const next = action.recipe(state.present)
      if (next === state.present) return state
      const coalesce = action.key && action.key === state.lastKey && action.now - state.lastAt < COALESCE_MS
      return {
        past: coalesce ? state.past : [...state.past, state.present].slice(-LIMIT),
        present: next,
        future: [],
        lastKey: action.key,
        lastAt: action.now,
      }
    }
    case 'undo': {
      const previous = state.past.at(-1)
      if (!previous) return state
      return { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], lastAt: 0 }
    }
    case 'redo': {
      const [next, ...future] = state.future
      if (!next) return state
      return { past: [...state.past, state.present], present: next, future, lastAt: 0 }
    }
  }
}

export function usePageHistory(initial: PageDraft) {
  const [state, dispatch] = useReducer(reducer, { past: [], present: initial, future: [], lastAt: 0 })

  const edit = useCallback(
    (recipe: (draft: PageDraft) => PageDraft, key?: string) => dispatch({ type: 'edit', recipe, key, now: Date.now() }),
    [],
  )
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])

  return {
    draft: state.present,
    edit,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
