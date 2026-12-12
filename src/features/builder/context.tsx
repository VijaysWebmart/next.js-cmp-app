'use client'

import { createContext, useContext } from 'react'

/** Minimal page info for page pickers and the page switcher. */
export interface PageSummary {
  id: number
  title: string
  slug: string
  _status?: 'draft' | 'published' | null
  createdAt: string
  updatedAt: string
}

export interface BuilderContextValue {
  pages: PageSummary[]
  /** Server validation errors keyed by full path, e.g. "layout.0.heading". */
  errors: Record<string, string>
}

export const BuilderContext = createContext<BuilderContextValue>({ pages: [], errors: {} })

export const useBuilder = () => useContext(BuilderContext)
