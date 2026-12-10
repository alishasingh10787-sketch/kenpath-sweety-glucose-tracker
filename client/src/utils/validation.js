import { slotLabel } from '../constants/slots'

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

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (new Date(`${date}T00:00:00`) > today) {
    return 'Date cannot be in the future.'
  }

  return ''
}

export function duplicateReadingMessage(slot) {
  return `You already have an ${slotLabel(slot)} reading for this date.`
}

export const MAX_READINGS_MESSAGE = 'You can add only 4 readings per day.'
