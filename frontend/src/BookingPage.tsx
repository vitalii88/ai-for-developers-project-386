import { Alert, Anchor, Button, Container, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLoaderData } from 'react-router'
import type { Booking, Day, EventType } from './client'
import { useForm } from './form'
import FormSubmit from './FormSubmit'
import MainHeading from './MainHeading'
import Placeholder from './Placeholder'
import { validateBooking, type BookingValues } from './validation'

// null: the server has no type with this id
export type BookingData = { eventType: EventType; days: Day[] } | null

// Every time is the owner's, in New York, whatever the browser's time zone is
const time = new Intl.DateTimeFormat('ru-RU', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' })
// A date has no time of day: new Date('2026-12-14') is its midnight in UTC, so it is read back in UTC
const dayName = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
// The same words for the day of an instant, which is the owner's day
const instantDayName = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'America/New_York',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

// White on the default blue.6 is 3.6:1, under WCAG AA; on blue.8 it is 5:1
const filledColor = 'blue.8'

const freeCount = (day: Day) => day.slots.filter((slot) => slot.free).length

// The refused slot may be gone from the re-read slots; day is the chosen one, unless no other day has a free slot
function refusalMessage(code: 'conflict' | 'slot_unavailable', start: string, minutes: number, day?: Day) {
  if (day && freeCount(day) === 0) return 'В этот день свободных слотов не осталось, выберите другой день.'
  const slot = `${time.format(new Date(start))}–${time.format(Date.parse(start) + minutes * 60_000)}`
  return code === 'conflict'
    ? `Слот ${slot} уже заняли, пока вы оформляли запись. Выберите другой свободный слот.`
    : `Слот ${slot} больше недоступен. Выберите другой свободный слот.`
}

// An alert, so the message is announced while the focus stays on the form. On a narrow screen the form is a screen
// below the list: the message scrolls into view when it appears.
function RefusalAlert({ children }: { children: string }) {
  const alert = useRef<HTMLDivElement>(null)
  // Braces: Chromium's scrollIntoView returns a value, which React would take for a cleanup function
  useEffect(() => {
    alert.current?.scrollIntoView({ block: 'nearest' })
  }, [])
  return (
    <Alert ref={alert} color="red">
      {children}
    </Alert>
  )
}

function AllTypesLink() {
  return (
    <Anchor component={Link} to="/book">
      Все типы событий
    </Anchor>
  )
}

const noBooking: BookingValues = { start: '', name: '', email: '', comment: '' }

// The type, the date and the time of a booking: the success screen and the owner's upcoming bookings show them alike
export function BookedSlot({ eventType, start, end }: { eventType: EventType; start: string; end: string }) {
  return (
    <>
      <Text fw={500}>
        {eventType.title}, {eventType.durationMinutes} мин
      </Text>
      <Text>{instantDayName.format(new Date(start))}</Text>
      <Text>
        {time.format(new Date(start))}–{time.format(new Date(end))}
      </Text>
    </>
  )
}

// Replaces the whole page; the path stays, so Layout does not move the focus and the screen does
function Confirmation({
  booking,
  eventType,
  onBookAgain,
}: {
  booking: Booking
  eventType: EventType
  onBookAgain: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  // A layout effect: the focus arrives with the screen, not a moment after it
  useLayoutEffect(() => heading.current?.focus(), [])

  return (
    <Container size="lg" py="xl">
      <MainHeading ref={heading}>Запись подтверждена. До встречи!</MainHeading>
      <Stack mt="md" gap="xs">
        <BookedSlot eventType={eventType} start={booking.start} end={booking.end} />
        <Text size="sm" c="gray.7">
          Время указано по Нью-Йорку
        </Text>
        <Text>
          {booking.name}, {booking.email}
        </Text>
      </Stack>
      <Button mt="lg" color={filledColor} onClick={onBookAgain}>
        Записаться ещё
      </Button>
    </Container>
  )
}

export default function BookingPage() {
  const data = useLoaderData<BookingData>()
  const [chosenDate, setChosenDate] = useState<string | null>(null)
  // The chosen slot is the form's start, so a guest who picks another slot keeps the fields
  const form = useForm<BookingValues, Booking>(noBooking, validateBooking)
  // The booking whose success screen «Записаться ещё» has closed; the answer stays in the form until the next send
  const [closed, setClosed] = useState<Booking>()
  const heading = useRef<HTMLHeadingElement>(null)
  const slotList = useRef<HTMLDivElement>(null)

  if (!data) {
    return (
      <Placeholder title="Тип события не найден">
        <AllTypesLink />
      </Placeholder>
    )
  }
  const { eventType, days } = data
  // Not before the slots are read again (busy until then), so «Записаться ещё» comes back to the new ones
  const booking = !form.busy && form.saved !== closed ? form.saved : undefined

  if (booking) {
    const bookAgain = () => {
      flushSync(() => {
        setClosed(booking)
        form.reset()
        if (!days.find((day) => day.date === chosenDate)?.slots.some((slot) => slot.free)) setChosenDate(null)
      })
      // Without a day there is no slot list: the top of the page then
      const target = slotList.current ?? heading.current
      target?.focus()
    }
    return <Confirmation booking={booking} eventType={eventType} onBookAgain={bookAgain} />
  }

  const chosenDay = days.find((day) => day.date === chosenDate)
  const windowEmpty = days.every((day) => freeCount(day) === 0)
  // The form keeps the refused slot until the guest picks another slot or day, and the message goes with it
  const refusal =
    form.refused && form.sent?.start === form.values.start
      ? refusalMessage(form.refused, form.values.start, eventType.durationMinutes, windowEmpty ? undefined : chosenDay)
      : undefined
  // Monday first; the cells before the first day stay empty
  const offset = (new Date(days[0].date).getUTCDay() + 6) % 7

  return (
    <Container size="lg" py="xl">
      <MainHeading ref={heading}>{eventType.title}</MainHeading>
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

      {/* start keeps the calendar's height; the slot list spans both rows, so a wide screen shows the form under the calendar */}
      <SimpleGrid
        mt="lg"
        cols={{ base: 1, sm: 2 }}
        spacing="xl"
        style={{ alignItems: 'start', gridTemplateRows: 'auto 1fr' }}
      >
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
                color={filledColor}
                disabled={free === 0}
                aria-pressed={day.date === chosenDate}
                aria-label={free > 0 ? `${name}, ${free} св.` : name}
                h={56}
                px={0}
                onClick={() => {
                  setChosenDate(day.date)
                  form.setField('start', '')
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

        {windowEmpty ? (
          <Stack gap="xs">
            {refusal && <RefusalAlert>{refusal}</RefusalAlert>}
            <Text>В ближайшие 14 дней свободных слотов нет. Выберите другой тип события.</Text>
            <Text>
              <AllTypesLink />
            </Text>
          </Stack>
        ) : chosenDay ? (
          // «Записаться ещё» brings the focus back here
          <Stack
            ref={slotList}
            tabIndex={-1}
            role="group"
            aria-label={`Слоты, ${dayName.format(new Date(chosenDay.date))}`}
            gap="xs"
            style={{ gridRow: 'span 2' }}
          >
            {refusal && <RefusalAlert>{refusal}</RefusalAlert>}
            {chosenDay.slots.map((slot) => {
              const range = `${time.format(new Date(slot.start))} – ${time.format(new Date(slot.end))}`
              const status = slot.free ? 'Свободно' : 'Занято'
              return (
                <Button
                  key={slot.start}
                  fullWidth
                  justify="space-between"
                  variant={slot.start === form.values.start ? 'filled' : 'default'}
                  color={filledColor}
                  disabled={!slot.free}
                  aria-pressed={slot.start === form.values.start}
                  aria-label={`${range}, ${status}`}
                  rightSection={status}
                  onClick={() => form.setField('start', slot.start)}
                >
                  {range}
                </Button>
              )
            })}
          </Stack>
        ) : (
          // The chosen day has left the window, past midnight in New York: no day is chosen now, the input stays in the form
          refusal && <RefusalAlert>{refusal}</RefusalAlert>
        )}
        {chosenDay && form.values.start && (
          <form onSubmit={form.onSubmit}>
            <Stack>
              <TextInput
                label="Имя"
                autoComplete="name"
                value={form.values.name}
                onChange={(event) => form.setField('name', event.currentTarget.value)}
                error={form.errors.name}
              />
              <TextInput
                label="Email"
                autoComplete="email"
                inputMode="email"
                value={form.values.email}
                onChange={(event) => form.setField('email', event.currentTarget.value)}
                error={form.errors.email}
              />
              <Textarea
                label="Комментарий"
                description="Необязательно. О чём хотите поговорить?"
                autosize
                minRows={3}
                value={form.values.comment}
                onChange={(event) => form.setField('comment', event.currentTarget.value)}
                error={form.errors.comment}
              />
              <FormSubmit busy={form.busy} failed={form.failed}>
                Записаться
              </FormSubmit>
            </Stack>
          </form>
        )}
      </SimpleGrid>
    </Container>
  )
}
