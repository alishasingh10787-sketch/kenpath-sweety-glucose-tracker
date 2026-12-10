import { slotLabel } from '../constants/slots'
import { todayIso } from './dates'

export function validateLogin({ email, password }) {
  if (!email.trim()) return 'Email is required.'
  if (!password) return 'Password is required.'
  return ''
}

export function validateSignup({ name, email, password }) {
  if (!name.trim()) return 'Name is required.'
  if (!email.trim()) return 'Email is required.'
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters long.'
  return ''
}

export function validateReading({ date, value }) {
  if (value === '' || value === null || value === undefined) {
    return 'Please enter a glucose value.'
  }

  const numericValue = Number(value)
  if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
    return 'Value must be between 40 and 600 mg/dl.'
  }

  if (!date) return 'Please choose a date.'

  if (date > todayIso()) {
    return 'Date cannot be in the future.'
  }

  return ''
}

export function duplicateReadingMessage(slot) {
  const label = slotLabel(slot)
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a'
  return `You already have ${article} ${label} reading for this date.`
}

export const MAX_READINGS_MESSAGE = 'You can add only 4 readings per day.'
