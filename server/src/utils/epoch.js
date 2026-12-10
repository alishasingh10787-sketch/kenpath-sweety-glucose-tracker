/** Unix epoch helpers — storage unit is milliseconds. */

function nowEpochMs() {
  return Date.now();
}

function toEpochMs(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    // Accept seconds if clearly too small for ms timestamps
    return value < 1e12 ? Math.trunc(value * 1000) : Math.trunc(value);
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    return toEpochMs(Number(value.trim()));
  }
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    const err = new Error('Invalid timestamp.');
    err.status = 400;
    throw err;
  }
  return parsed;
}

/** UTC midnight epoch ms for an ISO calendar day (YYYY-MM-DD). */
function isoDateToEpochDay(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const err = new Error('Please choose a valid date.');
    err.status = 400;
    throw err;
  }
  const ms = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== isoDate) {
    const err = new Error('Please choose a valid date.');
    err.status = 400;
    throw err;
  }
  return ms;
}

/** Convert a stored day epoch (or any ms) back to YYYY-MM-DD in UTC. */
function epochDayToIso(epochMs) {
  const ms = toEpochMs(epochMs);
  if (ms == null) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Normalize API input that may be ISO date or epoch into UTC-midnight epoch ms.
 */
function normalizeReadingDay(value) {
  if (value == null || value === '') {
    const err = new Error('Please choose a date.');
    err.status = 400;
    throw err;
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return isoDateToEpochDay(value);
  }
  const ms = toEpochMs(value);
  // Snap to UTC midnight for the calendar day of the provided timestamp
  return isoDateToEpochDay(epochDayToIso(ms));
}

function isExpiredEpoch(expiresAtMs, nowMs = nowEpochMs()) {
  return Number(expiresAtMs) <= nowMs;
}

module.exports = {
  nowEpochMs,
  toEpochMs,
  isoDateToEpochDay,
  epochDayToIso,
  normalizeReadingDay,
  isExpiredEpoch,
};
