import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, test } from 'vitest'
import { routes } from './routes'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

// getBy*/findBy* throw when the element is missing, so they are the assertions
test('home page shows the service, its pitch and why it is convenient', () => {
  renderAt('/')

  const headings = within(screen.getByRole('main')).getAllByRole('heading', { level: 1 })
  expect(headings.map((h) => h.textContent)).toEqual(['Запись на звонок'])
  screen.getByText('Запись за минуту')
  screen.getByText(
    'Хватит переписываться в поисках удобного времени: откройте календарь, выберите свободное окно — и звонок назначен.',
  )
  screen.getByRole('heading', { level: 2, name: 'Почему это удобно' })
  expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
    'Свободное время на 14 дней вперёд',
    'Длительность звонка под вашу задачу',
    'Без накладок: одно время — одна запись',
  ])
})

test('the logo leads home', async () => {
  renderAt('/admin')

  fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Запись на звонок' }))

  await screen.findByRole('heading', { level: 1, name: 'Запись на звонок' })
})

test('the call-to-action button opens the booking page', async () => {
  renderAt('/')

  fireEvent.click(screen.getByRole('link', { name: 'Записаться на звонок' }))

  await screen.findByRole('heading', { level: 1, name: 'Выбор даты и времени' })
})

test('the header button opens the booking page', async () => {
  renderAt('/')

  fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Записаться' }))

  await screen.findByRole('heading', { level: 1, name: 'Выбор даты и времени' })
})

test('the admin link opens the admin area', async () => {
  renderAt('/')

  fireEvent.click(screen.getByRole('link', { name: 'Админка' }))

  await screen.findByRole('heading', { level: 1, name: 'Админка' })
})

test('an unknown address shows "not found" with a way home', async () => {
  renderAt('/no-such-page')

  screen.getByRole('heading', { level: 1, name: 'Страница не найдена' })
  fireEvent.click(screen.getByRole('link', { name: 'На главную' }))

  await screen.findByRole('heading', { level: 1, name: 'Запись на звонок' })
})
