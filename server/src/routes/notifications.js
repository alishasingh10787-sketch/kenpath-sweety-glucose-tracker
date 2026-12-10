const express = require('express');
const notificationService = require('../services/notificationService');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await notificationService.listNotifications(req.user.id);
    res.json(data);
  }),
);

router.post(
  '/read-all',
  asyncHandler(async (req, res) => {
    const data = await notificationService.markAllRead(req.user.id);
    res.json(data);
  }),
);

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const item = await notificationService.markRead(req.user.id, req.params.id);
    res.json(item);
  }),
);

module.exports = router;
