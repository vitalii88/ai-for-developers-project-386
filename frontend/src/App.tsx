import '@mantine/core/styles.css'

import { Container, MantineProvider, Title } from '@mantine/core'

export default function App() {
  return (
    <MantineProvider>
      <Container py="xl">
        <Title>Запись на звонок</Title>
      </Container>
    </MantineProvider>
  )
}
