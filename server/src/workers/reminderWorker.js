const { Queue, Worker } = require('bullmq');
const { pool } = require('../db');
const { UserRole } = require('../constants/enums');
const { todayIso } = require('../utils/dates');
const { isoDateToEpochDay } = require('../utils/epoch');

const QUEUE_NAME = 'sweety-reminders';

function redisConnectionFromUrl(url) {
  if (!url) return null;
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    password: parsed.password || undefined,
    maxRetriesPerRequest: null,
  };
}

function startReminderWorker() {
  const connection = redisConnectionFromUrl(process.env.REDIS_URL);
  if (!connection) {
    console.log('Reminder worker skipped (REDIS_URL not set).');
    return null;
  }

  const queue = new Queue(QUEUE_NAME, { connection });
  const worker = new Worker(
    QUEUE_NAME,
    async () => {
      const today = todayIso();
      const todayEpoch = isoDateToEpochDay(today);
      const result = await pool.query(
        `SELECT u.id, u.email, u.name, COUNT(r.id)::int AS reading_count
         FROM users u
         LEFT JOIN readings r
           ON r.user_id = u.id AND r.reading_date = $1
         WHERE u.role = $2::user_role
         GROUP BY u.id
         HAVING COUNT(r.id) < 4`,
        [todayEpoch, UserRole.PATIENT],
      );

      for (const row of result.rows) {
        console.log(
          `[reminder] ${today} ${row.email} logged ${row.reading_count}/4 readings`,
        );
      }

      return { checked: result.rows.length, date: today, date_epoch: todayEpoch };
    },
    { connection },
  );

  worker.on('failed', (job, err) => {
    console.error('Reminder job failed:', err.message);
  });

  queue
    .add(
      'daily-incomplete-readings',
      {},
      {
        repeat: { pattern: process.env.REMINDER_CRON || '0 20 * * *' },
        removeOnComplete: 20,
        removeOnFail: 50,
      },
    )
    .catch((err) => console.warn('Could not schedule reminder job:', err.message));

  if (process.env.REMINDER_RUN_ON_BOOT === 'true') {
    queue.add('boot-check', {}, { removeOnComplete: true }).catch(() => {});
  }

  console.log('Reminder worker started.');
  return { queue, worker };
}

module.exports = { startReminderWorker };
