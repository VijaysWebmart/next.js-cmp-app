/** Params shape for dynamic App Router segments (params are async in Next.js 16). */
export interface RouteProps<TParams extends Record<string, string>> {
  params: Promise<TParams>
}

export type Size = 'sm' | 'md' | 'lg'

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'
