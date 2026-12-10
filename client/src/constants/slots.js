// Keep in sync with server reading_slot enum / READING_SLOTS
export const SLOT_OPTIONS = [
  { value: 'morning_fasting', label: 'Morning (fasting)' },
  { value: 'after_breakfast', label: 'After breakfast' },
  { value: 'after_lunch', label: 'After lunch' },
  { value: 'after_dinner', label: 'After dinner' },
]

export function slotLabel(value) {
  return SLOT_OPTIONS.find((s) => s.value === value)?.label ?? value
}
