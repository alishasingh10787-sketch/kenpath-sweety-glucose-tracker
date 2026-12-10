const express = require('express');
const { buildReport } = require('../services/reportsService');
const { UserRole, ReportType } = require('../constants/enums');
const { requireAuth, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { todayIso } = require('../utils/dates');

const router = express.Router();

router.use(requireAuth, requireRole(UserRole.PATIENT));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const type = req.query.type || ReportType.DAILY;
    const date = req.query.date || todayIso();
    const report = await buildReport(req.user.id, type, date);
    res.json(report);
  }),
);

module.exports = router;
