const express = require('express');
const readingsService = require('../services/readingsService');
const { UserRole } = require('../constants/enums');
const { requireAuth, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth, requireRole(UserRole.PATIENT));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await readingsService.listReadings(req.user.id, {
      page: req.query.page,
      limit: req.query.limit,
      date: req.query.date,
    });
    res.json(data);
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const reading = await readingsService.getReading(req.user.id, req.params.id);
    res.json(reading);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const reading = await readingsService.createReading(req.user.id, req.body || {});
    res.status(201).json(reading);
  }),
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const reading = await readingsService.updateReading(
      req.user.id,
      req.params.id,
      req.body || {},
    );
    res.json(reading);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await readingsService.deleteReading(req.user.id, req.params.id);
    res.status(204).send();
  }),
);

module.exports = router;
