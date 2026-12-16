import { expect, test } from '@playwright/test'
import { expectContrast } from './contrast.ts'

test('the guest sees the intro call on the booking page', async ({ page }) => {
  await page.goto('/book')

  await expect(page.getByRole('heading', { level: 2, name: 'Знакомство' })).toBeVisible()
  await expectContrast(page)
})

test('a failed read shows the load error with a readable retry button', async ({ page }) => {
  await page.route('**/api/event-types', (route) => route.fulfill({ status: 500 }))
  await page.goto('/book')

  await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()
  await expect(page.getByText('Не удалось загрузить данные')).toBeVisible()
  await expectContrast(page)
})

test('an unknown event type shows the not-found screen with a readable link to all types', async ({ page }) => {
  await page.goto('/book/no-such-type')

  await expect(page.getByRole('link', { name: 'Все типы событий' })).toBeVisible()
  await expectContrast(page)
})
