const { pool } = require('../db');
const { UserRole, READING_SLOTS, READING_SLOT_LABELS } = require('../constants/enums');
const { todayIso } = require('../utils/dates');
const { isoDateToEpochDay, nowEpochMs } = require('../utils/epoch');

function mapNotification(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    read_at: row.read_at == null ? null : Number(row.read_at),
    created_at: Number(row.created_at),
  };
}

async function upsertNotification(userId, { type, title, message, dedupeKey }) {
  const now = nowEpochMs();
  await pool.query(
    `INSERT INTO notifications (user_id, type, title, message, dedupe_key, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, dedupe_key) DO UPDATE
       SET title = EXCLUDED.title,
           message = EXCLUDED.message,
           type = EXCLUDED.type`,
    [userId, type, title, message, dedupeKey, now],
  );
}

async function markDedupeRead(userId, dedupeKey) {
  await pool.query(
    `UPDATE notifications
     SET read_at = COALESCE(read_at, $1)
     WHERE user_id = $2 AND dedupe_key = $3 AND read_at IS NULL`,
    [nowEpochMs(), userId, dedupeKey],
  );
}

async function syncTodayReminders(userId) {
  const today = todayIso();
  const todayEpoch = isoDateToEpochDay(today);
  const result = await pool.query(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2`,
    [userId, todayEpoch],
  );
  const logged = new Set(result.rows.map((row) => row.slot));
  const missing = READING_SLOTS.filter((slot) => !logged.has(slot));

  for (const slot of READING_SLOTS) {
    const key = `slot:${today}:${slot}`;
    if (logged.has(slot)) {
      await markDedupeRead(userId, key);
      continue;
    }
    const label = READING_SLOT_LABELS[slot];
    await upsertNotification(userId, {
      type: 'missing_slot',
      title: `Reminder: ${label}`,
      message: `You have not logged your ${label} reading for today yet.`,
      dedupeKey: key,
    });
  }

  const incompleteKey = `incomplete:${today}`;
  if (missing.length === 0) {
    await markDedupeRead(userId, incompleteKey);
  } else {
    await upsertNotification(userId, {
      type: 'incomplete_day',
      title: 'Daily reading reminder',
      message: `You have logged ${logged.size} of 4 readings today. ${missing.length} slot${missing.length === 1 ? '' : 's'} still open.`,
      dedupeKey: incompleteKey,
    });
  }

  return { today, logged: logged.size, missing: missing.length };
}

async function syncRemindersForIncompletePatients() {
  const today = todayIso();
  const todayEpoch = isoDateToEpochDay(today);
  const result = await pool.query(
    `SELECT u.id, u.email, COUNT(r.id)::int AS reading_count
     FROM users u
     LEFT JOIN readings r
       ON r.user_id = u.id AND r.reading_date = $1
     WHERE u.role = $2::user_role
     GROUP BY u.id
     HAVING COUNT(r.id) < 4`,
    [todayEpoch, UserRole.PATIENT],
  );

  for (const row of result.rows) {
    await syncTodayReminders(row.id);
    console.log(
      `[reminder] ${today} ${row.email} logged ${row.reading_count}/4 readings`,
    );
  }

  return { checked: result.rows.length, date: today };
}

async function listNotifications(userId) {
  const user = await pool.query(`SELECT role FROM users WHERE id = $1`, [userId]);
  if (user.rows[0]?.role === UserRole.PATIENT) {
    await syncTodayReminders(userId);
  }

  const result = await pool.query(
    `SELECT id, type, title, message, read_at, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 30`,
    [userId],
  );
  const items = result.rows.map(mapNotification);
  return {
    items,
    unreadCount: items.filter((item) => item.read_at == null).length,
  };
}

async function markRead(userId, id) {
  const result = await pool.query(
    `UPDATE notifications
     SET read_at = COALESCE(read_at, $1)
     WHERE id = $2 AND user_id = $3
     RETURNING id, type, title, message, read_at, created_at`,
    [nowEpochMs(), id, userId],
  );
  if (!result.rows[0]) {
    const err = new Error('Notification not found.');
    err.status = 404;
    throw err;
  }
  return mapNotification(result.rows[0]);
}

async function markAllRead(userId) {
  await pool.query(
    `UPDATE notifications
     SET read_at = COALESCE(read_at, $1)
     WHERE user_id = $2 AND read_at IS NULL`,
    [nowEpochMs(), userId],
  );
  return listNotifications(userId);
}

module.exports = {
  syncTodayReminders,
  syncRemindersForIncompletePatients,
  listNotifications,
  markRead,
  markAllRead,
};
