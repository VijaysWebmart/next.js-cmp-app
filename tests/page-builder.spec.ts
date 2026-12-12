import { expect, test } from '@playwright/test'

import { expectNoHorizontalOverflow } from './helpers'

test.describe('section library (/design-system/blocks)', () => {
  test('renders every section variation without horizontal overflow', async ({ page }) => {
    await page.goto('/design-system/blocks')
    await expect(page.getByRole('heading', { level: 1, name: 'Section library' })).toBeVisible()
    // 25 variations, each with a label badge.
    await expect(page.locator('main > div.border-t')).toHaveCount(25)
    await expectNoHorizontalOverflow(page)
  })

  test('section background styles each paint a distinct, opaque colour', async ({ page }) => {
    await page.goto('/design-system/blocks')
    const colors = await page.evaluate(() =>
      ['default', 'muted', 'dark', 'brand'].map((scheme) => {
        const el = document.querySelector(`section.scheme-${scheme}`) ?? document.querySelector('section:not([class*="scheme-"])')
        return el ? getComputedStyle(el).backgroundColor : 'missing'
      }),
    )
    const [, muted, dark, brand] = colors
    for (const color of [muted, dark, brand]) expect(color).not.toMatch(/missing|rgba\(0, 0, 0, 0\)|transparent/)
    expect(new Set([muted, dark, brand]).size).toBe(3)
  })

  test('FAQ items expand with the keyboard', async ({ page }) => {
    await page.goto('/design-system/blocks')
    const question = page.getByText('Do I need a developer to build pages?').first()
    const details = page.locator('details').filter({ has: question }).first()
    await expect(details).not.toHaveAttribute('open')
    await details.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(details).toHaveAttribute('open', '')
    await expect(details.getByText(/Pick sections, fill in the fields/)).toBeVisible()
  })
})

test.describe('CMS pages', () => {
  test('pricing page highlights the recommended plan', async ({ page }) => {
    await page.goto('/pricing')
    const plans = page.locator('#plans li').filter({ has: page.getByRole('heading', { level: 3 }) })
    await expect(plans).toHaveCount(3)
    await expect(page.getByText('Most popular')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Start 14-day trial' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
  })

  test('FAQ sections publish FAQPage structured data', async ({ page }) => {
    await page.goto('/pricing')
    const json = await page.locator('script[type="application/ld+json"]').first().textContent()
    const data = JSON.parse(json ?? '{}')
    expect(data['@type']).toBe('FAQPage')
    expect(data.mainEntity.length).toBeGreaterThan(0)
  })

  test('in-page button jumps to its section anchor', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'See features' }).click()
    await expect(page).toHaveURL(/#features$/)
    await expect(page.locator('#features')).toBeInViewport()
  })

  test('SEO fields set the description and canonical URL', async ({ page }) => {
    await page.goto('/about')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /senior team/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/about$/)
  })
})

test.describe('draft preview security', () => {
  test('preview requires a logged-in CMS user', async ({ request }) => {
    const response = await request.get('/next/preview?path=/about', { maxRedirects: 0 })
    expect(response.status()).toBe(403)
  })

  test('preview rejects external redirect targets', async ({ request }) => {
    for (const path of ['//evil.example', 'https://evil.example', '/\\evil.example']) {
      const response = await request.get(`/next/preview?path=${encodeURIComponent(path)}`, { maxRedirects: 0 })
      expect(response.status()).toBe(400)
    }
  })
})
