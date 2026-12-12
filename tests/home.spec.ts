import { expect, test } from '@playwright/test'

import { expectNoHorizontalOverflow } from './helpers'

/*
 * Runs against the seeded test database (npm run test:e2e:seed): Home, About and Pricing pages
 * plus header/footer menus.
 */

test.describe('homepage (CMS page "home")', () => {
  test('renders the hero as the only h1 and sections below it', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Build beautiful pages without code')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Build beautiful pages without writing code')
    await expect(page.getByRole('heading', { level: 2, name: 'Everything you need to launch' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
  })

  test('hero image is preloaded for LCP and every image has alt text', async ({ page }) => {
    await page.goto('/')
    const hero = page.locator('section').first().locator('img').first()
    await expect(hero).toHaveAttribute('alt', /dashboard/i)
    await expect(hero).toHaveAttribute('fetchpriority', 'high')
    const missingAlt = await page.locator('img:not([alt])').count()
    expect(missingAlt).toBe(0)
  })

  test('/home redirects to /', async ({ page }) => {
    await page.goto('/home')
    await expect(page).toHaveURL(/\/$/)
  })

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#main-content')).toBeFocused()
  })
})

test('header menu from the CMS navigates between pages', async ({ page }, testInfo) => {
  await page.goto('/')
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click()
  }
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We help teams tell their story on the web')
  if (testInfo.project.name !== 'mobile') {
    const mainNav = page.getByRole('navigation', { name: 'Main' })
    await expect(mainNav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page')
  }
})

test('footer columns come from the CMS', async ({ page }) => {
  await page.goto('/pricing')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('navigation', { name: 'Product' })).toBeVisible()
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Next.js CMS`)
})

test('unknown page shows the not-found state', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.getByText('Page not found')).toBeVisible()
})

test('health endpoint responds', async ({ request }) => {
  const response = await request.get('/api/health')
  expect(response.ok()).toBe(true)
  expect(await response.json()).toMatchObject({ status: 'ok' })
})

test('sitemap lists published pages', async ({ request }) => {
  const body = await (await request.get('/sitemap.xml')).text()
  expect(body).toContain('/about</loc>')
  expect(body).toContain('/pricing</loc>')
})
