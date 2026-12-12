const isBuildPhase = () => process.env.NEXT_PHASE === 'phase-production-build'

/**
 * Runs a CMS query. During `next build` the database may be unreachable (e.g. Docker builds),
 * so the fallback is used and the page is refreshed from the CMS at runtime via ISR.
 */
export async function queryWithBuildFallback<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run()
  } catch (error) {
    if (!isBuildPhase()) throw error
    console.warn(`[cms] ${label}: database unavailable during build, using fallback.`)
    return fallback
  }
}
