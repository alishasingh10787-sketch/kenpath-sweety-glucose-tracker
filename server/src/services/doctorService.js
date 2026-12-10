const { pool } = require('../db');
const { UserRole } = require('../constants/enums');
const { nowEpochMs } = require('../utils/epoch');
const { buildReport } = require('./reportsService');

async function listPatients(doctorId) {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email
     FROM doctor_patients dp
     JOIN users u ON u.id = dp.patient_id
     WHERE dp.doctor_id = $1
     ORDER BY u.name ASC`,
    [doctorId],
  );
  return { items: result.rows };
}

async function assertDoctorOwnsPatient(doctorId, patientId) {
  const result = await pool.query(
    `SELECT 1
     FROM doctor_patients
     WHERE doctor_id = $1 AND patient_id = $2`,
    [doctorId, patientId],
  );
  if (!result.rows[0]) {
    const err = new Error('Patient not found or not assigned to you.');
    err.status = 404;
    throw err;
  }
}

async function assignPatient(doctorId, email) {
  const normalized = String(email || '')
    .trim()
    .toLowerCase();
  if (!normalized) {
    const err = new Error('Patient email is required.');
    err.status = 400;
    throw err;
  }

  const found = await pool.query(
    `SELECT id, name, email, role FROM users WHERE email = $1`,
    [normalized],
  );
  const patient = found.rows[0];
  if (!patient || patient.role !== UserRole.PATIENT) {
    const err = new Error('No patient account found with that email.');
    err.status = 404;
    throw err;
  }
  if (patient.id === doctorId) {
    const err = new Error('You cannot assign yourself as a patient.');
    err.status = 400;
    throw err;
  }

  try {
    await pool.query(
      `INSERT INTO doctor_patients (doctor_id, patient_id, created_at)
       VALUES ($1, $2, $3)`,
      [doctorId, patient.id, nowEpochMs()],
    );
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error('This patient is already assigned to you.');
      conflict.status = 409;
      throw conflict;
    }
    throw err;
  }

  return { id: patient.id, name: patient.name, email: patient.email };
}

async function patientReport(doctorId, patientId, type, date) {
  await assertDoctorOwnsPatient(doctorId, patientId);
  const report = await buildReport(patientId, type, date);
  const patient = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [patientId],
  );
  return {
    ...report,
    patient: patient.rows[0],
  };
}

module.exports = {
  listPatients,
  assignPatient,
  patientReport,
};
