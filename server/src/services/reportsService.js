const { pool } = require('../db');
const { ReadingSlot, ReportType, isReportType } = require('../constants/enums');
const { isValidIsoDate, reportRange, todayIso } = require('../utils/dates');
const { cacheGet, cacheSet, reportCacheKey } = require('../redis');
const { mapReading } = require('./readingsService');

async function buildReport(userId, type, date) {
  if (!isReportType(type)) {
    const err = new Error('Report type must be daily, mtd, or monthly.');
    err.status = 400;
    throw err;
  }

  const isoDate = date || todayIso();
  if (!isValidIsoDate(isoDate)) {
    const err = new Error('Please choose a valid date.');
    err.status = 400;
    throw err;
  }

  const cacheKey = reportCacheKey(userId, type, isoDate);
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const range = reportRange(type, isoDate);
  const result = await pool.query(
    `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3
     ORDER BY reading_date ASC,
       CASE slot
         WHEN '${ReadingSlot.MORNING_FASTING}'::reading_slot THEN 1
         WHEN '${ReadingSlot.AFTER_BREAKFAST}'::reading_slot THEN 2
         WHEN '${ReadingSlot.AFTER_LUNCH}'::reading_slot THEN 3
         WHEN '${ReadingSlot.AFTER_DINNER}'::reading_slot THEN 4
         ELSE 5
       END ASC`,
    [userId, range.start, range.end],
  );

  const readings = result.rows.map(mapReading);
  const values = readings.map((r) => r.value);
  const count = values.length;
  const average =
    count === 0
      ? null
      : Math.round((values.reduce((sum, v) => sum + v, 0) / count) * 10) / 10;

  const report = {
    type,
    date: isoDate,
    range: {
      start: range.start,
      end: range.end,
      start_iso: range.start_iso,
      end_iso: range.end_iso,
    },
    highest: count ? Math.max(...values) : null,
    lowest: count ? Math.min(...values) : null,
    average,
    count,
    readings: type === ReportType.DAILY ? readings : undefined,
  };

  await cacheSet(cacheKey, report, Number(process.env.REPORT_CACHE_TTL || 300));
  return report;
}

module.exports = { buildReport };
