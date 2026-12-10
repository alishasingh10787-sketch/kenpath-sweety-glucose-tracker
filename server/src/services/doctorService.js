const { pool } = require('../db');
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
  patientReport,
};
