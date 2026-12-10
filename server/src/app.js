const express = require('express');
const cors = require('cors');
const { pool } = require('./db');
const { getRedis } = require('./redis');
const authRoutes = require('./routes/auth');
const readingsRoutes = require('./routes/readings');
const reportsRoutes = require('./routes/reports');
const doctorRoutes = require('./routes/doctor');
const notificationRoutes = require('./routes/notifications');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim())
        : true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      message: 'Sweety API is running',
    });
  });

  app.get('/health/db', async (req, res) => {
    try {
      const result = await pool.query('SELECT 1 AS ok');
      res.json({
        status: 'ok',
        database: 'connected',
        result: result.rows[0],
      });
    } catch (err) {
      console.error('DB health failed:', err.message);
      res.status(503).json({
        status: 'error',
        database: 'disconnected',
        message: err.message,
      });
    }
  });

  app.get('/health/redis', async (req, res) => {
    const redis = getRedis();
    if (!redis) {
      return res.json({ status: 'skipped', redis: 'not_configured' });
    }
    try {
      const pong = await redis.ping();
      res.json({ status: 'ok', redis: pong });
    } catch (err) {
      res.status(503).json({ status: 'error', redis: 'disconnected', message: err.message });
    }
  });

  app.use('/auth', authRoutes);
  app.use('/readings', readingsRoutes);
  app.use('/reports', reportsRoutes);
  app.use('/doctor', doctorRoutes);
  app.use('/notifications', notificationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
