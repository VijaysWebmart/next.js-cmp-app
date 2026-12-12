import { expect, test } from '@playwright/test'

import { loginAsEditor } from './helpers'

/* Editor experience in the Payload admin (desktop only), as the e2e-only editor account. */

test.describe('page builder admin', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'admin is tested on desktop')
  })

  test.beforeEach(async ({ page }) => {
    await loginAsEditor(page.request)
  })

  test('pages open in the visual builder; the classic editor stays available', async ({ page }) => {
    await page.goto('/admin/collections/pages?where[slug][equals]=about')
    await expect(page.getByRole('link', { name: 'Open page builder' })).toBeVisible()
    await page.getByRole('link', { name: 'About' }).first().click()
    await expect(page).toHaveURL(/\/builder\/\d+$/)
    await expect(page.getByRole('heading', { name: 'Page settings' })).toBeVisible()

    const id = page.url().split('/').pop()
    await page.goto(`/admin/collections/pages/${id}?classic=1`)
    await expect(page.getByRole('link', { name: 'Open page builder' })).toHaveAttribute('href', `/builder/${id}`)
    // Versions stay in the admin.
    const versions = await page.request.get(`/admin/collections/pages/${id}/versions`, { maxRedirects: 0 })
    expect(versions.status()).toBe(200)
  })

  test('section picker shows grouped sections with previews', async ({ page }) => {
    const created = await page.request.post('/api/pages?draft=true', {
      data: { title: `Classic editor ${Date.now()}`, layout: [], _status: 'draft' },
    })
    const { doc } = (await created.json()) as { doc: { id: number } }
    await page.goto(`/admin/collections/pages/${doc.id}?classic=1`)
    await page.getByRole('button', { name: 'Add Section' }).click()
    await expect(page.getByRole('heading', { name: 'Add Section' })).toBeVisible()
    for (const group of ['Page headers', 'Content', 'Media', 'Marketing']) {
      await expect(page.getByText(group, { exact: true }).first()).toBeVisible()
    }
    await expect(page.locator('img[src^="/blocks/"]')).toHaveCount(12)
    await page.getByPlaceholder('Search for a block').fill('pric')
    await expect(page.locator('img[src^="/blocks/"]')).toHaveCount(1)
    await page.locator('img[src="/blocks/pricing.svg"]').click()
    await expect(page.getByRole('heading', { name: 'Add Section' })).toBeHidden()
    await expect(page.locator('#field-layout')).toContainText('Pricing')
  })

  test('existing page offers live preview and SEO tab', async ({ page }) => {
    const { docs } = (await (await page.request.get('/api/pages?where[slug][equals]=about&depth=0')).json()) as {
      docs: { id: number }[]
    }
    await page.goto(`/admin/collections/pages/${docs[0]?.id}?classic=1`)
    await expect(page.getByRole('button', { name: 'SEO' })).toBeVisible()
    // Section headers summarise each block so long pages are easy to scan.
    const headers = page.locator('.pb-row-label')
    await expect(headers).toHaveCount(7)
    await expect(headers.first()).toContainText('Hero')
    await expect(headers.first()).toContainText('We help teams tell their story on the web')
    await expect(headers.first()).toContainText('Minimal')
    await expect(headers.nth(3)).toContainText('2019 Founded')
    // Live preview opens from the eye icon in the document controls.
    await expect(page.locator('#live-preview-toggler, [aria-label*="live preview" i], .live-preview-toggler').first()).toBeVisible()
  })
})
