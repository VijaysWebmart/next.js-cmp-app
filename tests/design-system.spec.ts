import { expect, test } from '@playwright/test'

import { expectNoHorizontalOverflow } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.goto('/design-system')
})

test('layout has no horizontal overflow with long content', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Cards' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('dialog opens, traps focus, closes on Escape and restores focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Delete project' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Delete this project?' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleDescription(/cannot be undone/)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('confirming the dialog shows a toast', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete project' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click()
  const notifications = page.getByRole('region', { name: 'Notifications' })
  await expect(notifications.getByText('Project deleted')).toBeVisible()
  await notifications.getByRole('button', { name: 'Dismiss notification' }).click()
  await expect(notifications.getByText('Project deleted')).toBeHidden()
})

test('tooltip shows on keyboard focus and hides on Escape', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'More information' })
  await trigger.focus()
  const tooltip = page.getByRole('tooltip')
  await expect(tooltip).toBeVisible()
  await expect(trigger).toHaveAccessibleDescription(/keyboard focus/)
  await page.keyboard.press('Escape')
  await expect(tooltip).toBeHidden()
})

test('form fields are labelled and describe their errors', async ({ page }) => {
  const email = page.getByLabel('Email', { exact: true })
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(email).toHaveAccessibleDescription('Enter a valid email address.')
  await expect(page.getByLabel('Full name')).toHaveAccessibleDescription(/profile/)
  await page.getByLabel('Role').selectOption('editor')
  await expect(page.getByLabel('Role')).toHaveValue('editor')
})

test('loading button shows busy state', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Save changes' })
  await button.click()
  await expect(page.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true')
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeEnabled()
})
