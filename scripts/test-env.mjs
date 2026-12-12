/**
 * Environment for e2e tests and Lighthouse: a separate database so test runs never touch
 * your development data. Override with E2E_DATABASE_URL / E2E_PAYLOAD_SECRET.
 */
export const testEnv = {
  ...process.env,
  NODE_ENV: 'production',
  DATABASE_URL: process.env.E2E_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/next_js_cms_e2e',
  PAYLOAD_SECRET: process.env.E2E_PAYLOAD_SECRET ?? 'e2e-only-secret-value-at-least-32-characters',
}
