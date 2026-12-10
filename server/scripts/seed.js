require('dotenv').config();

const bcrypt = require('bcryptjs');
const { pool } = require('../src/db');
const { UserRole, ReadingSlot } = require('../src/constants/enums');
const { nowEpochMs, isoDateToEpochDay } = require('../src/utils/epoch');

async function upsertUser({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const createdAt = nowEpochMs();
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, created_at)
     VALUES ($1, $2, $3, $4::user_role, $5)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role
     RETURNING id, name, email, role, created_at`,
    [name, email, passwordHash, role, createdAt],
  );
  return result.rows[0];
}

async function seed() {
  const patient = await upsertUser({
    name: 'Maya Patel',
    email: 'patient@sweety.test',
    password: 'password123',
    role: UserRole.PATIENT,
  });

  const patient2 = await upsertUser({
    name: 'Arjun Mehta',
    email: 'arjun@sweety.test',
    password: 'password123',
    role: UserRole.PATIENT,
  });

  const doctor = await upsertUser({
    name: 'Dr. Demo',
    email: 'doctor@sweety.test',
    password: 'password123',
    role: UserRole.DOCTOR,
  });

  const linkAt = nowEpochMs();
  await pool.query(
    `INSERT INTO doctor_patients (doctor_id, patient_id, created_at)
     VALUES ($1, $2, $4), ($1, $3, $4)
     ON CONFLICT DO NOTHING`,
    [doctor.id, patient.id, patient2.id, linkAt],
  );

  await pool.query(`DELETE FROM readings WHERE user_id = $1`, [patient.id]);

  const samples = [
    ['2026-12-08', ReadingSlot.MORNING_FASTING, 108],
    ['2026-12-08', ReadingSlot.AFTER_BREAKFAST, 129],
    ['2026-12-08', ReadingSlot.AFTER_LUNCH, 142],
    ['2026-12-07', ReadingSlot.MORNING_FASTING, 104],
    ['2026-12-07', ReadingSlot.AFTER_LUNCH, 148],
    ['2026-12-07', ReadingSlot.AFTER_DINNER, 136],
    ['2026-12-06', ReadingSlot.MORNING_FASTING, 112],
    ['2026-12-06', ReadingSlot.AFTER_BREAKFAST, 135],
  ];

  for (const [isoDate, slot, value] of samples) {
    const ts = nowEpochMs();
    const readingDate = isoDateToEpochDay(isoDate);
    await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value, created_at, updated_at)
       VALUES ($1, $2, $3::reading_slot, $4, $5, $5)`,
      [patient.id, readingDate, slot, value, ts],
    );
  }

  console.log('Seed complete.');
  console.log('Patient login: patient@sweety.test / password123');
  console.log('Doctor login:  doctor@sweety.test / password123');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
