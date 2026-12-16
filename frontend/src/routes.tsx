import { Anchor, Center, Loader } from '@mantine/core'
import { Link, type LoaderFunctionArgs, type RouteObject } from 'react-router'
import AdminEventTypesPage from './AdminEventTypesPage'
import AdminLayout from './AdminLayout'
import AdminWorkingTimePage from './AdminWorkingTimePage'
import BookingPage, { type BookingData } from './BookingPage'
import {
  createBooking,
  createEventType,
  getEventType,
  getWorkingTime,
  listEventTypes,
  listSlots,
  listUpcomingBookings,
  updateWorkingTime,
} from './client'
import EventTypesPage from './EventTypesPage'
import { send } from './form'
import HomePage from './HomePage'
import Layout from './Layout'
import LoadError from './LoadError'
import Placeholder from './Placeholder'
import UpcomingBookingsPage from './UpcomingBookingsPage'

// throwOnError: a failed read reaches the ErrorBoundary instead of coming back as { error }
const loadEventTypes = async () => (await listEventTypes({ throwOnError: true })).data

const loadBooking = async ({ params }: LoaderFunctionArgs): Promise<BookingData> => {
  const path = { id: params.id ?? '' }
  const [eventType, days] = await Promise.all([getEventType({ path }), listSlots({ path })])
  // An unknown type is a screen of the page; any other failure is a failed read for the ErrorBoundary
  if (eventType.error?.code === 'not_found') return null
  if (!eventType.data || !days.data) throw new Error('Не удалось загрузить тип события и его слоты')
  return { eventType: eventType.data, days: days.data }
}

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
          { path: 'book', loader: loadEventTypes, Component: EventTypesPage },
          {
            path: 'book/:id',
            loader: loadBooking,
            action: async ({ request, params }) =>
              send(async () => createBooking({ path: { id: params.id ?? '' }, body: await request.json() })),
            // A refused slot is an error status, which skips the re-read; the guest must see the slots as they are now
            shouldRevalidate: ({ actionResult, defaultShouldRevalidate }) =>
              actionResult?.code === 'conflict' || actionResult?.code === 'slot_unavailable' || defaultShouldRevalidate,
            Component: BookingPage,
          },
          {
            path: 'admin',
            Component: AdminLayout,
            children: [
              {
                index: true,
                loader: async () => (await listUpcomingBookings({ throwOnError: true })).data,
                Component: UpcomingBookingsPage,
              },
              {
                path: 'event-types',
                loader: loadEventTypes,
                action: async ({ request }) => send(async () => createEventType({ body: await request.json() })),
                Component: AdminEventTypesPage,
              },
              {
                path: 'working-time',
                loader: async () => (await getWorkingTime({ throwOnError: true })).data,
                action: async ({ request }) => send(async () => updateWorkingTime({ body: await request.json() })),
                Component: AdminWorkingTimePage,
              },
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
