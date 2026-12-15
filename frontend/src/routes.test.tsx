import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, test } from 'vitest'
import type { ApiError, EventType } from './client'
import { client } from './client/client.gen'
import { routes } from './routes'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

// The generated client gets this response instead of the network; the SDK and loaders run for real
function respond(status: number, body: EventType[] | ApiError) {
  client.setConfig({ fetch: async () => Response.json(body, { status }) })
}

const introCall: EventType = {
  id: 'intro-call',
  title: 'Знакомство',
  description: 'Короткий звонок, чтобы познакомиться и обсудить вашу задачу.',
  durationMinutes: 30,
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
  respond(200, [])
  renderAt('/')

  fireEvent.click(screen.getByRole('link', { name: 'Записаться на звонок' }))

  await screen.findByRole('heading', { level: 1, name: 'Выберите тип события' })
})

test('the header button opens the booking page', async () => {
  respond(200, [])
  renderAt('/')

  fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Записаться' }))

  await screen.findByRole('heading', { level: 1, name: 'Выберите тип события' })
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

test('the booking page lists the event types in the order the API gives', async () => {
  respond(200, [
    introCall,
    { id: 'deep-dive', title: 'Разбор задачи', description: 'Подробно разбираем вашу задачу.', durationMinutes: 90 },
  ])
  renderAt('/book')

  await screen.findByRole('heading', { level: 1, name: 'Выберите тип события' })
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
    'Знакомство',
    'Разбор задачи',
  ])
  screen.getByText('Короткий звонок, чтобы познакомиться и обсудить вашу задачу.')
  screen.getByText('30 мин')
  screen.getByText('90 мин')
})

test('the booking page says so when the owner has no event types yet', async () => {
  respond(200, [])
  renderAt('/book')

  await screen.findByText('Владелец ещё не создал ни одного типа события.')
})

test.each([
  ['the server fails', () => respond(500, { code: 'internal_error', message: 'Внутренняя ошибка сервера' })],
  ['the network fails', () => client.setConfig({ fetch: () => Promise.reject(new TypeError('Failed to fetch')) })],
])('when %s, the page under the header offers to retry', async (_, fail) => {
  fail()
  renderAt('/book')

  await screen.findByRole('heading', { level: 1, name: 'Не удалось загрузить данные' })
  within(screen.getByRole('banner')).getByRole('link', { name: 'Записаться' })

  respond(200, [introCall])
  fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))

  await screen.findByRole('heading', { level: 2, name: 'Знакомство' })
})
