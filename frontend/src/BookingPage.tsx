import { Anchor, Box, Button, Container, SimpleGrid, Stack, Text } from '@mantine/core'
import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import type { Day, EventType } from './client'
import MainHeading from './MainHeading'
import Placeholder from './Placeholder'

// null: the server has no type with this id
export type BookingData = { eventType: EventType; days: Day[] } | null

// Every time is the owner's, in New York, whatever the browser's time zone is
const time = new Intl.DateTimeFormat('ru-RU', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' })
// A date has no time of day: new Date('2026-12-14') is its midnight in UTC, so it is read back in UTC
const dayName = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

// White on the default blue.6 is 3.6:1, under WCAG AA; on blue.8 it is 5:1
const chosen = 'blue.8'

const freeCount = (day: Day) => day.slots.filter((slot) => slot.free).length

function AllTypesLink() {
  return (
    <Anchor component={Link} to="/book">
      Все типы событий
    </Anchor>
  )
}

export default function BookingPage() {
  const data = useLoaderData<BookingData>()
  const [chosenDate, setChosenDate] = useState<string | null>(null)
  const [chosenStart, setChosenStart] = useState<string | null>(null)

  if (!data) {
    return (
      <Placeholder title="Тип события не найден">
        <AllTypesLink />
      </Placeholder>
    )
  }
  const { eventType, days } = data
  const chosenDay = days.find((day) => day.date === chosenDate)
  // Monday first; the cells before the first day stay empty
  const offset = (new Date(days[0].date).getUTCDay() + 6) % 7

  return (
    <Container size="lg" py="xl">
      <MainHeading>{eventType.title}</MainHeading>
      <Text mt="xs" fw={500}>
        {eventType.durationMinutes} мин
      </Text>
      {/* pre-line keeps the owner's line breaks */}
      <Text mt="xs" c="gray.7" style={{ whiteSpace: 'pre-line' }}>
        {eventType.description}
      </Text>
      <Text mt="md" size="sm" c="gray.7">
        Время указано по Нью-Йорку
      </Text>

      {/* start: the calendar keeps its height beside a long slot list */}
      <SimpleGrid mt="lg" cols={{ base: 1, sm: 2 }} spacing="xl" style={{ alignItems: 'start' }}>
        <SimpleGrid cols={7} spacing={4} verticalSpacing={4}>
          {weekdays.map((weekday) => (
            // Each day's button names its weekday in full
            <Text key={weekday} ta="center" size="sm" c="gray.7" aria-hidden>
              {weekday}
            </Text>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <div key={i} />
          ))}
          {days.map((day) => {
            const free = freeCount(day)
            const name = dayName.format(new Date(day.date))
            return (
              <Button
                key={day.date}
                variant={day.date === chosenDate ? 'filled' : 'default'}
                color={chosen}
                disabled={free === 0}
                aria-pressed={day.date === chosenDate}
                aria-label={free > 0 ? `${name}, ${free} св.` : name}
                h={56}
                px={0}
                onClick={() => {
                  setChosenDate(day.date)
                  setChosenStart(null)
                }}
              >
                {/* Spans: a button may hold only phrasing content */}
                <Stack component="span" gap={0} align="center">
                  {Number(day.date.slice(8))}
                  {free > 0 && (
                    <Text component="span" fz={11}>
                      {free} св.
                    </Text>
                  )}
                </Stack>
              </Button>
            )
          })}
        </SimpleGrid>

        {days.every((day) => freeCount(day) === 0) ? (
          <Box>
            <Text>В ближайшие 14 дней свободных слотов нет. Выберите другой тип события.</Text>
            <Text mt="xs">
              <AllTypesLink />
            </Text>
          </Box>
        ) : (
          chosenDay && (
            <Stack gap="xs">
              {chosenDay.slots.map((slot) => {
                const range = `${time.format(new Date(slot.start))} – ${time.format(new Date(slot.end))}`
                const status = slot.free ? 'Свободно' : 'Занято'
                return (
                  <Button
                    key={slot.start}
                    fullWidth
                    justify="space-between"
                    variant={slot.start === chosenStart ? 'filled' : 'default'}
                    color={chosen}
                    disabled={!slot.free}
                    aria-pressed={slot.start === chosenStart}
                    aria-label={`${range}, ${status}`}
                    rightSection={status}
                    onClick={() => setChosenStart(slot.start)}
                  >
                    {range}
                  </Button>
                )
              })}
            </Stack>
          )
        )}
      </SimpleGrid>
    </Container>
  )
}
