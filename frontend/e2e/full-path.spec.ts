import { expect, test } from '@playwright/test'

// Its own type and guest: other tests book on the same server, in any order
const title = 'Полный путь'
const guest = 'Ольга Полный Путь'
const email = 'olga.full-path@example.com'

test('the owner creates a type, a guest books it, and the owner sees the booking among the upcoming ones', async ({
  page,
}) => {
  await page.goto('/admin/event-types')
  await page.getByLabel('ID', { exact: true }).fill('full-path')
  await page.getByLabel('Название').fill(title)
  await page.getByLabel('Описание').fill('Тип браузерного теста полного пути.')
  await page.getByLabel('Длительность, мин').fill('30')
  await page.getByRole('button', { name: 'Создать' }).click()
  await expect(page.getByRole('alert')).toHaveText(`Тип «${title}» создан`)

  await page.getByRole('link', { name: 'Записаться', exact: true }).click()
  // A card's link is named by its whole text, which starts with the title
  await page.getByRole('link', { name: new RegExp(`^${title}`) }).click()
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()

  // The window's 14 days start with the server's today, whatever the time and the day of the week
  const days = page.getByRole('button', { name: /^\S+, \d+ \S+/ })
  await expect(days).toHaveCount(14)
  let first = 1
  while (!(await days.nth(first).isEnabled())) first++
  const day = days.nth(first)
  // «вторник, 15 декабря, 18 св.» is shown as «вторник, 15 декабря» after the booking
  const date = (await day.getAttribute('aria-label'))?.replace(/, \d+ св\.$/, '') ?? ''
  await day.click()
  // Ends by 10:00, clear of the conflict test's 10:00–11:00 on the same day
  await page.getByRole('button', { name: '09:00 – 09:30, Свободно' }).click()
  await page.getByLabel('Имя').fill(guest)
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Записаться', exact: true }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Запись подтверждена. До встречи!' })).toBeVisible()
  for (const text of [`${title}, 30 мин`, date, '09:00–09:30', 'Время указано по Нью-Йорку']) {
    await expect(page.getByText(text, { exact: true })).toBeVisible()
  }

  await page.getByRole('link', { name: 'Админка' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Предстоящие записи' })).toBeVisible()
  const card = page.getByRole('listitem').filter({ hasText: guest })
  for (const text of [`${title}, 30 мин`, date, '09:00–09:30', guest]) {
    await expect(card.getByText(text, { exact: true })).toBeVisible()
  }
  await expect(card.getByRole('link', { name: email })).toHaveAttribute('href', `mailto:${email}`)
})
