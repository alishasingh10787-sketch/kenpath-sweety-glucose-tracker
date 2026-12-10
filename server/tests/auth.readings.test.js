/**
 * Integration tests — require a running Postgres with schema applied.
 * Skipped automatically when DATABASE_URL is missing or DB is unreachable.
 */
require('dotenv').config();

const request = require('supertest');
const { createApp } = require('../src/app');
const { pool } = require('../src/db');

const app = createApp();
const hasDb = Boolean(process.env.DATABASE_URL);
let dbReady = false;

beforeAll(async () => {
  if (!hasDb) return;
  try {
    await pool.query('SELECT 1');
    dbReady = true;
  } catch {
    dbReady = false;
  }
});

afterAll(async () => {
  await pool.end();
});

const maybe = () => (dbReady ? test : test.skip);

describe('auth + readings API', () => {
  const email = `patient_${Date.now()}@example.com`;
  let accessToken;
  let readingId;

  maybe()('registers a patient', async () => {
    const res = await request(app).post('/auth/register').send({
      name: 'Test Patient',
      email,
      password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(email);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
    accessToken = res.body.accessToken;
  });

  maybe()('rejects invalid glucose value', async () => {
    const res = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ reading_date: '2026-12-01', slot: 'morning_fasting', value: 12 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  maybe()('creates a reading', async () => {
    const res = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ reading_date: '2026-12-01', slot: 'morning_fasting', value: 110 });
    expect(res.status).toBe(201);
    expect(res.body.value).toBe(110);
    readingId = res.body.id;
  });

  maybe()('blocks duplicate slot for same day', async () => {
    const res = await request(app)
      .post('/readings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ reading_date: '2026-12-01', slot: 'morning_fasting', value: 120 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already have/i);
  });

  maybe()('lists readings with pagination', async () => {
    const res = await request(app)
      .get('/readings?page=1&limit=10')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
  });

  maybe()('returns daily report stats', async () => {
    const res = await request(app)
      .get('/reports?type=daily&date=2026-12-01')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.average).toBe(110);
    expect(res.body.readings).toHaveLength(1);
  });

  maybe()('deletes a reading', async () => {
    const res = await request(app)
      .delete(`/readings/${readingId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(204);
  });
});
