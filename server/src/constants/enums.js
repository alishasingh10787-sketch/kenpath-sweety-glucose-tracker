/**
 * Mirrors PostgreSQL enums in db/schema.sql (plus API-only report types).
 * Keep USER_ROLES / READING_SLOTS in sync with user_role / reading_slot.
 */

const UserRole = Object.freeze({
  PATIENT: 'patient',
  DOCTOR: 'doctor',
});

const ReadingSlot = Object.freeze({
  MORNING_FASTING: 'morning_fasting',
  AFTER_BREAKFAST: 'after_breakfast',
  AFTER_LUNCH: 'after_lunch',
  AFTER_DINNER: 'after_dinner',
});

const ReportType = Object.freeze({
  DAILY: 'daily',
  MTD: 'mtd',
  MONTHLY: 'monthly',
});

const USER_ROLES = Object.freeze(Object.values(UserRole));
const READING_SLOTS = Object.freeze(Object.values(ReadingSlot));
const REPORT_TYPES = Object.freeze(Object.values(ReportType));

const READING_SLOT_LABELS = Object.freeze({
  [ReadingSlot.MORNING_FASTING]: 'Morning (fasting)',
  [ReadingSlot.AFTER_BREAKFAST]: 'After breakfast',
  [ReadingSlot.AFTER_LUNCH]: 'After lunch',
  [ReadingSlot.AFTER_DINNER]: 'After dinner',
});

function isUserRole(value) {
  return USER_ROLES.includes(value);
}

function isReadingSlot(value) {
  return READING_SLOTS.includes(value);
}

function isReportType(value) {
  return REPORT_TYPES.includes(value);
}

module.exports = {
  UserRole,
  ReadingSlot,
  ReportType,
  USER_ROLES,
  READING_SLOTS,
  REPORT_TYPES,
  READING_SLOT_LABELS,
  isUserRole,
  isReadingSlot,
  isReportType,
};
