import { expect, test } from '@playwright/test'

import { loginAsEditor } from './helpers'

/*
 * Visual page builder (/builder/:id), desktop only. Each test works on its own new page in the
 * e2e database, so the seeded Home/About/Pricing pages stay untouched.
 */

test.describe('visual page builder', () => {
  test.describe.configure({ mode: 'serial' })

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the builder is tested on desktop')
  })

  test('requires a CMS login', async ({ page }) => {
    await page.goto('/builder/1')
    await expect(page).toHaveURL(/\/admin\/login\?redirect=%2Fbuilder%2F1/)
  })

  test('build, edit and publish a page', async ({ page }) => {
    await loginAsEditor(page.request)
    const title = `Builder test ${Date.now()}`
    const created = await page.request.post('/api/pages?draft=true', { data: { title, layout: [], _status: 'draft' } })
    expect(created.ok()).toBe(true)
    const { doc } = (await created.json()) as { doc: { id: number; slug: string } }

    await page.goto(`/builder/${doc.id}`)
    const canvas = page.frameLocator('iframe[title="Page canvas"]')
    await expect(canvas.getByRole('heading', { name: 'Start building this page' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Page settings' })).toBeVisible()

    // Start from a template.
    await canvas.getByRole('button', { name: 'Use a template' }).click()
    await page.getByRole('button', { name: 'Use this template' }).first().click()
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveText('Build beautiful pages without writing code')

    // Click a section on the canvas and edit it in the inspector; the canvas updates live.
    await canvas.getByRole('heading', { level: 1 }).click()
    await expect(page.getByRole('heading', { name: /Hero · section 1/ })).toBeVisible()
    await page.getByRole('textbox', { name: /^Heading\b/ }).fill('Hello from the visual builder')
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveText('Hello from the visual builder')

    // Design tab: switch the hero to the centred layout.
    await page.getByRole('tab', { name: 'Design' }).click()
    await page.getByRole('radio', { name: /^Centred/ }).click()
    await expect(page.getByRole('radio', { name: /^Centred/ })).toHaveAttribute('aria-checked', 'true')

    // Undo / redo.
    await page.getByRole('button', { name: /^Undo/ }).click()
    await expect(page.getByRole('radio', { name: /^Split/ })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: /^Redo/ }).click()
    await expect(page.getByRole('radio', { name: /^Centred/ })).toHaveAttribute('aria-checked', 'true')

    // Add a section from the panel; it is inserted after the selected one and selected.
    await page.getByRole('button', { name: 'Add section' }).first().click()
    await page.getByRole('button', { name: 'Banner', exact: true }).click()
    await expect(page.getByRole('heading', { name: /Call to action · section 2/ })).toBeVisible()

    // Layers lists every section in order.
    await page.getByRole('button', { name: 'Layers' }).click()
    const layers = page.getByRole('complementary', { name: 'Layers' }).getByRole('listitem')
    await expect(layers).toHaveCount(10)
    await expect(layers.nth(1)).toContainText('Call to action')

    // Phone preview renders the page at 390 px.
    await page.getByRole('button', { name: 'Close panel' }).click()
    await page.getByRole('button', { name: 'Mobile (390 px)' }).click()
    await expect(page.getByText('Mobile · 390 px')).toBeVisible()

    // Publish, then the public page shows the change.
    await page.getByRole('button', { name: 'Publish' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Published' })).toBeVisible({ timeout: 15_000 })
    const live = await page.request.get(`/${doc.slug}`)
    expect(live.ok()).toBe(true)
    expect(await live.text()).toContain('Hello from the visual builder')
  })

  test('publishing shows field errors for incomplete sections', async ({ page }) => {
    await loginAsEditor(page.request)
    const created = await page.request.post('/api/pages?draft=true', {
      data: { title: `Builder errors ${Date.now()}`, layout: [], _status: 'draft' },
    })
    const { doc } = (await created.json()) as { doc: { id: number } }

    await page.goto(`/builder/${doc.id}`)
    const canvas = page.frameLocator('iframe[title="Page canvas"]')
    await canvas.getByRole('button', { name: 'Add a section' }).click()
    // A blank image section has no image, which is required.
    await page.getByRole('group', { name: 'Image styles' }).getByRole('button', { name: 'Blank' }).click()
    await page.getByRole('button', { name: 'Publish' }).click()
    await expect(page.getByText('Could not publish')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('alert').first()).toBeVisible()
  })
})
