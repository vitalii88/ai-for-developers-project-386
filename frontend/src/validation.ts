import type { EventType } from './client'

// The rules and texts match backend/validate.go; api/validation-cases.json holds the cases both pass

export type FieldErrors<V> = Partial<Record<keyof V, string>>

// Characters as code points, the way Go counts runes, not UTF-16 units; the caller trims s first
function textFits(s: string, maxChars: number) {
  const n = [...s].length
  return n >= 1 && n <= maxChars
}

// What the form holds: NumberInput gives a string while the field is empty
export type EventTypeValues = Omit<EventType, 'durationMinutes'> & { durationMinutes: number | string }

// A repeated id needs the server, which answers with that field error
export function validateEventType(values: EventTypeValues): FieldErrors<EventTypeValues> {
  const errors: FieldErrors<EventTypeValues> = {}
  const id = values.id.trim()
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 50) {
    errors.id = 'Только строчные латинские буквы, цифры и дефис между ними, до 50 символов'
  }
  if (!textFits(values.title.trim(), 100)) {
    errors.title = 'Введите название, до 100 символов'
  }
  if (!textFits(values.description.trim(), 500)) {
    errors.description = 'Введите описание, до 500 символов'
  }
  const minutes = values.durationMinutes
  if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 5 || minutes > 1260) {
    errors.durationMinutes = 'Целое число минут от 5 до 1260'
  }
  return errors
}
