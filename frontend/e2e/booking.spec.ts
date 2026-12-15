import { expect, test } from '@playwright/test'

test('the guest sees the intro call on the booking page', async ({ page }) => {
  await page.goto('/book')

  await expect(page.getByRole('heading', { level: 2, name: 'Знакомство' })).toBeVisible()
})
