const { Queue, Worker } = require('bullmq');
const {
  syncRemindersForIncompletePatients,
} = require('../services/notificationService');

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
    async () => syncRemindersForIncompletePatients(),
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
