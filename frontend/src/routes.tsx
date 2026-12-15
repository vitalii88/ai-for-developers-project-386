import { Anchor, Center, Loader } from '@mantine/core'
import { Link, type RouteObject } from 'react-router'
import AdminLayout from './AdminLayout'
import { listEventTypes } from './client'
import EventTypesPage from './EventTypesPage'
import HomePage from './HomePage'
import Layout from './Layout'
import LoadError from './LoadError'
import MainHeading from './MainHeading'
import Placeholder from './Placeholder'

export const routes: RouteObject[] = [
  {
    Component: Layout,
    children: [
      {
        // Pathless and under Layout, so the header stays during the first load and on a failed read
        HydrateFallback: () => (
          <Center h="100%">
            <Loader />
          </Center>
        ),
        ErrorBoundary: LoadError,
        children: [
          { index: true, Component: HomePage },
          {
            path: 'book',
            // throwOnError: a failed read reaches the ErrorBoundary instead of coming back as { error }
            loader: async () => (await listEventTypes({ throwOnError: true })).data,
            Component: EventTypesPage,
          },
          {
            path: 'admin',
            Component: AdminLayout,
            children: [
              { index: true, element: <MainHeading>Предстоящие записи</MainHeading> },
              { path: 'event-types', element: <MainHeading>Типы событий</MainHeading> },
              { path: 'working-time', element: <MainHeading>Рабочее время</MainHeading> },
            ],
          },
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
    ],
  },
]
