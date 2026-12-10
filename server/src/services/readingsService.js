const { pool } = require('../db');
const { ReadingSlot, isReadingSlot } = require('../constants/enums');
const { duplicateSlotMessage } = require('../utils/slots');
const { isFutureDate, isValidIsoDate } = require('../utils/dates');
const {
  nowEpochMs,
  normalizeReadingDay,
  epochDayToIso,
  isoDateToEpochDay,
} = require('../utils/epoch');
const { cacheDelByPrefix } = require('../redis');

function mapReading(row) {
  const readingDate = Number(row.reading_date);
  return {
    id: row.id,
    user_id: row.user_id,
    reading_date: readingDate,
    reading_date_iso: epochDayToIso(readingDate),
    slot: row.slot,
    value: row.value,
    created_at: Number(row.created_at),
    updated_at: Number(row.updated_at),
  };
}

function validateReadingPayload({ reading_date, slot, value }) {
  const payload = {};

  payload.reading_date = normalizeReadingDay(reading_date);
  if (isFutureDate(payload.reading_date)) {
    const err = new Error('Date cannot be in the future.');
    err.status = 400;
    throw err;
  }

  if (!slot || !isReadingSlot(slot)) {
    const err = new Error('Please choose a valid time slot.');
    err.status = 400;
    throw err;
  }
  payload.slot = slot;

  if (value === '' || value === null || value === undefined) {
    const err = new Error('Please enter a glucose value.');
    err.status = 400;
    throw err;
  }
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < 40 || numeric > 600) {
    const err = new Error('Value must be between 40 and 600 mg/dl.');
    err.status = 400;
    throw err;
  }
  payload.value = numeric;

  return payload;
}

async function invalidateReportCache(userId) {
  await cacheDelByPrefix(`report:v2:${userId}:`);
}

function resolveFilterDay(date) {
  if (!date) return null;
  if (typeof date === 'string' && isValidIsoDate(date)) {
    return isoDateToEpochDay(date);
  }
  return normalizeReadingDay(date);
}

async function listReadings(userId, { page = 1, limit = 20, date } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const offset = (safePage - 1) * safeLimit;

  const params = [userId];
  let where = 'WHERE user_id = $1';
  if (date) {
    params.push(resolveFilterDay(date));
    where += ` AND reading_date = $${params.length}`;
  }

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM readings ${where}`,
    params,
  );
  const total = countResult.rows[0].total;

  params.push(safeLimit, offset);
  const result = await pool.query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     ${where}
     ORDER BY reading_date DESC,
       CASE slot
         WHEN '${ReadingSlot.MORNING_FASTING}'::reading_slot THEN 1
         WHEN '${ReadingSlot.AFTER_BREAKFAST}'::reading_slot THEN 2
         WHEN '${ReadingSlot.AFTER_LUNCH}'::reading_slot THEN 3
         WHEN '${ReadingSlot.AFTER_DINNER}'::reading_slot THEN 4
         ELSE 5
       END DESC,
       created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return {
    items: result.rows.map(mapReading),
    page: safePage,
    limit: safeLimit,
    total,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

async function getReading(userId, id) {
  const result = await pool.query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  const row = result.rows[0];
  if (!row) {
    const err = new Error('Reading not found.');
    err.status = 404;
    throw err;
  }
  return mapReading(row);
}

async function createReading(userId, body) {
  const payload = validateReadingPayload(body);
  const now = nowEpochMs();

  const existing = await pool.query(
    `SELECT id, slot FROM readings
     WHERE user_id = $1 AND reading_date = $2`,
    [userId, payload.reading_date],
  );

  if (existing.rows.some((r) => r.slot === payload.slot)) {
    const err = new Error(duplicateSlotMessage(payload.slot));
    err.status = 400;
    throw err;
  }
  if (existing.rows.length >= 4) {
    const err = new Error('You can add only 4 readings per day.');
    err.status = 400;
    throw err;
  }

  try {
    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value, created_at, updated_at)
       VALUES ($1, $2, $3::reading_slot, $4, $5, $5)
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [userId, payload.reading_date, payload.slot, payload.value, now],
    );
    await invalidateReportCache(userId);
    return mapReading(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error(duplicateSlotMessage(payload.slot));
      conflict.status = 400;
      throw conflict;
    }
    throw err;
  }
}

async function updateReading(userId, id, body) {
  const current = await getReading(userId, id);
  const payload = validateReadingPayload({
    reading_date: body.reading_date ?? current.reading_date,
    slot: body.slot ?? current.slot,
    value: body.value ?? current.value,
  });
  const now = nowEpochMs();

  const others = await pool.query(
    `SELECT id, slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
    [userId, payload.reading_date, id],
  );

  if (others.rows.some((r) => r.slot === payload.slot)) {
    const err = new Error(duplicateSlotMessage(payload.slot));
    err.status = 400;
    throw err;
  }
  if (others.rows.length >= 4) {
    const err = new Error('You can add only 4 readings per day.');
    err.status = 400;
    throw err;
  }

  try {
    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           slot = $2::reading_slot,
           value = $3,
           updated_at = $4
       WHERE id = $5 AND user_id = $6
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [payload.reading_date, payload.slot, payload.value, now, id, userId],
    );
    await invalidateReportCache(userId);
    return mapReading(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error(duplicateSlotMessage(payload.slot));
      conflict.status = 400;
      throw conflict;
    }
    throw err;
  }
}

async function deleteReading(userId, id) {
  const result = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, userId],
  );
  if (!result.rows[0]) {
    const err = new Error('Reading not found.');
    err.status = 404;
    throw err;
  }
  await invalidateReportCache(userId);
  return { ok: true };
}

module.exports = {
  listReadings,
  getReading,
  createReading,
  updateReading,
  deleteReading,
  mapReading,
};
