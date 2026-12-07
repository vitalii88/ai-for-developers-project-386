import { render, screen } from '@testing-library/react'
import { test } from 'vitest'
import App from './App'

test('renders the app title', () => {
  render(<App />)

  // getByRole throws when no such heading is rendered
  screen.getByRole('heading', { name: 'Запись на звонок' })
})
