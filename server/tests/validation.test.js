const {
  duplicateSlotMessage,
  SLOT_VALUES,
} = require('../src/utils/slots');
const {
  UserRole,
  ReadingSlot,
  ReportType,
  USER_ROLES,
  READING_SLOTS,
  REPORT_TYPES,
} = require('../src/constants/enums');
const {
  isValidIsoDate,
  isFutureDate,
  reportRange,
  todayIso,
} = require('../src/utils/dates');
const {
  isoDateToEpochDay,
  epochDayToIso,
  nowEpochMs,
} = require('../src/utils/epoch');

describe('enums', () => {
  test('role and slot enums match Postgres values', () => {
    expect(USER_ROLES).toEqual([UserRole.PATIENT, UserRole.DOCTOR]);
    expect(READING_SLOTS).toHaveLength(4);
    expect(READING_SLOTS).toContain(ReadingSlot.AFTER_LUNCH);
    expect(REPORT_TYPES).toEqual([
      ReportType.DAILY,
      ReportType.MTD,
      ReportType.MONTHLY,
    ]);
  });
});

describe('slot helpers', () => {
  test('has exactly four slots', () => {
    expect(SLOT_VALUES).toHaveLength(4);
  });

  test('duplicate message matches assignment style for after_lunch', () => {
    expect(duplicateSlotMessage(ReadingSlot.AFTER_LUNCH)).toBe(
      'You already have an After lunch reading for this date.',
    );
  });
});

describe('epoch helpers', () => {
  test('iso day converts to UTC midnight epoch ms', () => {
    expect(isoDateToEpochDay('2026-10-15')).toBe(
      Date.parse('2026-10-15T00:00:00.000Z'),
    );
    expect(epochDayToIso(isoDateToEpochDay('2026-10-15'))).toBe('2026-10-15');
  });

  test('nowEpochMs returns millisecond precision', () => {
    const now = nowEpochMs();
    expect(now).toBeGreaterThan(1e12);
  });
});

describe('date helpers', () => {
  test('validates ISO dates', () => {
    expect(isValidIsoDate('2026-12-08')).toBe(true);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('08-12-2026')).toBe(false);
  });

  test('future date detection uses today boundary', () => {
    expect(isFutureDate(todayIso())).toBe(false);
    expect(isFutureDate('2099-01-01')).toBe(true);
  });

  test('report ranges return epoch bounds plus iso labels', () => {
    expect(reportRange(ReportType.DAILY, '2026-10-15')).toEqual({
      start: isoDateToEpochDay('2026-10-15'),
      end: isoDateToEpochDay('2026-10-15'),
      start_iso: '2026-10-15',
      end_iso: '2026-10-15',
    });
    expect(reportRange(ReportType.MTD, '2026-10-15')).toEqual({
      start: isoDateToEpochDay('2026-10-01'),
      end: isoDateToEpochDay('2026-10-15'),
      start_iso: '2026-10-01',
      end_iso: '2026-10-15',
    });
    expect(reportRange(ReportType.MONTHLY, '2026-10-15')).toEqual({
      start: isoDateToEpochDay('2026-09-01'),
      end: isoDateToEpochDay('2026-09-30'),
      start_iso: '2026-09-01',
      end_iso: '2026-09-30',
    });
  });
});
