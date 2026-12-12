/**
 * Centralised, validated access to server-side environment variables.
 *
 * During `next build` real secrets are usually not available (for example in a
 * Docker build stage), so validation is deferred to runtime: placeholders are
 * returned during the build phase and the server throws on first use if a
 * variable is still missing.
 */

const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build'

type ServerEnvKey = 'DATABASE_URL' | 'PAYLOAD_SECRET'

function readRequired(key: ServerEnvKey): string {
  const value = process.env[key]?.trim()
  if (value) return value
  if (isBuildPhase) return `build-placeholder-${key.toLowerCase()}`
  throw new Error(
    `Missing required environment variable "${key}". Copy .env.example to .env and set it.`,
  )
}

function validateSecret(secret: string): string {
  if (process.env.NODE_ENV === 'production' && !isBuildPhase && secret.length < 32) {
    throw new Error('PAYLOAD_SECRET must be at least 32 characters in production.')
  }
  return secret
}

export const serverEnv = {
  get DATABASE_URL() {
    return readRequired('DATABASE_URL')
  },
  get PAYLOAD_SECRET() {
    return validateSecret(readRequired('PAYLOAD_SECRET'))
  },
}
