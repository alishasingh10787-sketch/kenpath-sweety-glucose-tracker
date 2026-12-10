const {
  UserRole,
  ReadingSlot,
  USER_ROLES,
  READING_SLOTS,
  isUserRole,
  isReadingSlot,
} = require('../src/constants/enums');
const { nowEpochMs, toEpochMs, isExpiredEpoch } = require('../src/utils/epoch');

describe('enums', () => {
  test('user roles match postgres enum', () => {
    expect(USER_ROLES).toEqual(['patient', 'doctor']);
    expect(isUserRole(UserRole.PATIENT)).toBe(true);
    expect(isUserRole('admin')).toBe(false);
  });

  test('reading slots match postgres enum', () => {
    expect(READING_SLOTS).toEqual([
      'morning_fasting',
      'after_breakfast',
      'after_lunch',
      'after_dinner',
    ]);
    expect(isReadingSlot(ReadingSlot.AFTER_LUNCH)).toBe(true);
    expect(isReadingSlot('bedtime')).toBe(false);
  });
});

describe('epoch helpers', () => {
  test('nowEpochMs returns millisecond timestamp', () => {
    const now = nowEpochMs();
    expect(now).toBeGreaterThan(1e12);
  });

  test('toEpochMs normalizes Date and seconds', () => {
    const ms = Date.parse('2026-01-01T00:00:00.000Z');
    expect(toEpochMs(new Date(ms))).toBe(ms);
    expect(toEpochMs(Math.trunc(ms / 1000))).toBe(ms);
  });

  test('isExpiredEpoch compares correctly', () => {
    expect(isExpiredEpoch(nowEpochMs() - 1000)).toBe(true);
    expect(isExpiredEpoch(nowEpochMs() + 60_000)).toBe(false);
  });
});
