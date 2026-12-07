import { Container, Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'

export default function Placeholder({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container size="lg" py="xl">
      <Title order={1}>{title}</Title>
      <Text mt="md">{children}</Text>
    </Container>
  )
}
