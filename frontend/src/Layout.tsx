import '@mantine/core/styles.css'

import { Anchor, Box, Button, Container, Group, MantineProvider } from '@mantine/core'
import { Link, Outlet } from 'react-router'

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" aria-hidden>
      <g stroke="var(--mantine-color-blue-6)" strokeLinecap="round">
        <rect x="2" y="4" width="16" height="15" rx="2" />
        <path d="M2 8.5h16M6 2v4M14 2v4" />
      </g>
      <rect x="13.5" y="10.5" width="8" height="12.5" rx="1.5" fill="var(--mantine-color-yellow-5)" stroke="var(--mantine-color-blue-6)" />
      <path d="M16.5 21h2" stroke="var(--mantine-color-blue-6)" strokeLinecap="round" />
    </svg>
  )
}

export default function Layout() {
  return (
    <MantineProvider>
      {/* The grid gives <main> all the height left under the header, whatever the header's height */}
      <Box mih="100dvh" style={{ display: 'grid', gridTemplateRows: 'auto 1fr' }}>
        <header style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
          <Container size="lg">
            <Group justify="space-between" h={60}>
              <Anchor component={Link} to="/" fw={700} underline="never">
                <Group gap="xs">
                  <Logo />
                  Запись на звонок
                </Group>
              </Anchor>
              <Group component="nav" gap="lg">
                <Button component={Link} to="/book" color="yellow" autoContrast>
                  Записаться
                </Button>
                <Anchor component={Link} to="/admin">
                  Админка
                </Anchor>
              </Group>
            </Group>
          </Container>
        </header>
        <main>
          <Outlet />
        </main>
      </Box>
    </MantineProvider>
  )
}
