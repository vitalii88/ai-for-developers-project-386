import { Anchor } from '@mantine/core'
import { Link, type RouteObject } from 'react-router'
import HomePage from './HomePage'
import Layout from './Layout'
import Placeholder from './Placeholder'

export const routes: RouteObject[] = [
  {
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: 'book', element: <Placeholder title="Выбор даты и времени">Раздел в разработке</Placeholder> },
      { path: 'admin', element: <Placeholder title="Админка">Раздел в разработке</Placeholder> },
      {
        path: '*',
        element: (
          <Placeholder title="Страница не найдена">
            <Anchor component={Link} to="/">
              На главную
            </Anchor>
          </Placeholder>
        ),
      },
    ],
  },
]
