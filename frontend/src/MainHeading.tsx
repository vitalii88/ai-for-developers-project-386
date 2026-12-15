import { Title, type TitleProps } from '@mantine/core'
import { useEffect } from 'react'

const SERVICE = 'Запись на звонок'

// The one h1 of a screen. The tab is named after it; tabIndex -1 lets Layout focus it after a path change.
export default function MainHeading({
  children,
  ...props
}: Omit<TitleProps, 'order' | 'children'> & { children: string }) {
  useEffect(() => {
    document.title = children === SERVICE ? SERVICE : `${children} — ${SERVICE}`
  }, [children])

  return (
    <Title order={1} tabIndex={-1} {...props}>
      {children}
    </Title>
  )
}
