import { type APIRequestContext, expect, type Page } from '@playwright/test'

/** Fails if the page scrolls horizontally (a common responsive layout bug). */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow, 'page should not scroll horizontally').toBeLessThanOrEqual(0)
}

/**
 * Throwaway CMS account that exists only in the e2e database (created on first use).
 * Never a real credential.
 */
export const E2E_EDITOR = { email: 'e2e-editor@example.test', password: 'e2e-only-password-1234' }

/** Logs in through the API; the auth cookie is shared with the page's browser context. */
export async function loginAsEditor(request: APIRequestContext) {
  let response = await request.post('/api/users/login', { data: E2E_EDITOR })
  if (!response.ok()) {
    const register = await request.post('/api/users/first-register', { data: E2E_EDITOR })
    expect(register.ok(), `first-register failed (${register.status()}): only works on an empty users table`).toBe(true)
    response = await request.post('/api/users/login', { data: E2E_EDITOR })
  }
  expect(response.ok()).toBe(true)
}
