require('dotenv').config();

const { createApp } = require('./app');
const { getRedis } = require('./redis');
const { startReminderWorker } = require('./workers/reminderWorker');

const app = createApp();
const PORT = process.env.PORT || 5000;

// Warm optional Redis connection
getRedis();

if (process.env.ENABLE_REMINDER_WORKER !== 'false') {
  try {
    startReminderWorker();
  } catch (err) {
    console.warn('Reminder worker failed to start:', err.message);
  }
}

app.listen(PORT, () => {
  console.log(`Sweety API listening on http://localhost:${PORT}`);
});
