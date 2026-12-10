import { format, formatISO, isValid, parseISO } from 'date-fns'

/**
 * API dates → Date.
 * Accepts epoch ms (number|numeric string), YYYY-MM-DD, ISO datetime, or Date.
 * Reading days from the API are UTC-midnight epoch ms for that calendar day.
 */
export function fromApiDate(value) {
  if (value == null || value === '') return null
  if (value instanceof Date) return isValid(value) ? value : null

  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value
    const date = new Date(ms)
    return isValid(date) ? date : null
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^\d+$/.test(trimmed)) return fromApiDate(Number(trimmed))
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const date = parseISO(`${trimmed}T00:00:00.000Z`)
      return isValid(date) ? date : null
    }
    const date = parseISO(trimmed)
    return isValid(date) ? date : null
  }

  return null
}

/** True when the value came from an epoch / UTC day (not a local wall-clock instant). */
function isEpochLike(value) {
  return (
    typeof value === 'number' ||
    (typeof value === 'string' && /^\d+$/.test(value.trim()))
  )
}

/**
 * Use UTC calendar parts for epoch day values so Asia/US timezones
 * do not shift the stored day when formatting.
 */
function forCalendarFormat(value, date) {
  if (!isEpochLike(value) && !(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value))) {
    return date
  }
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

/** YYYY-MM-DD for <input type="date"> and API query params. */
export function toIsoDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = fromApiDate(value)
  if (!date) return ''
  if (isEpochLike(value)) return date.toISOString().slice(0, 10)
  return formatISO(date, { representation: 'date' })
}

/** Today's calendar day as YYYY-MM-DD (local). */
export function todayIso() {
  return formatISO(new Date(), { representation: 'date' })
}

/** Display an instant (epoch ms) with date and time. */
export function formatDateTime(value, pattern = 'MMM d, h:mm a') {
  const date = fromApiDate(value)
  if (!date) return ''
  return format(date, pattern)
}

/** Display label, e.g. "Dec 8, 2026". */
export function formatDate(value, pattern = 'MMM d, yyyy') {
  const date = fromApiDate(value)
  if (!date) return ''
  return format(forCalendarFormat(value, date), pattern)
}

export function formatDateRange(start, end, pattern = 'MMM d, yyyy') {
  const startLabel = formatDate(start, pattern)
  const endLabel = formatDate(end, pattern)
  if (!startLabel || !endLabel) return ''
  if (toIsoDate(start) === toIsoDate(end)) return startLabel
  return `${startLabel} – ${endLabel}`
}

/** Prefer API iso labels when present, else epoch bounds. */
export function formatReportRange(range) {
  if (!range) return ''
  return formatDateRange(range.start_iso || range.start, range.end_iso || range.end)
}

/** Prefer reading_date_iso, fall back to epoch reading_date. */
export function readingDayForInput(reading) {
  if (!reading) return ''
  return reading.reading_date_iso || toIsoDate(reading.reading_date)
}
