const express = require('express');
const doctorService = require('../services/doctorService');
const { UserRole, ReportType } = require('../constants/enums');
const { requireAuth, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { todayIso } = require('../utils/dates');

const router = express.Router();

router.use(requireAuth, requireRole(UserRole.DOCTOR));

router.get(
  '/patients',
  asyncHandler(async (req, res) => {
    const data = await doctorService.listPatients(req.user.id);
    res.json(data);
  }),
);

router.post(
  '/patients',
  asyncHandler(async (req, res) => {
    const patient = await doctorService.assignPatient(req.user.id, req.body?.email);
    res.status(201).json(patient);
  }),
);

router.get(
  '/patients/:patientId/reports',
  asyncHandler(async (req, res) => {
    const type = req.query.type || ReportType.DAILY;
    const date = req.query.date || todayIso();
    const report = await doctorService.patientReport(
      req.user.id,
      req.params.patientId,
      type,
      date,
    );
    res.json(report);
  }),
);

module.exports = router;
