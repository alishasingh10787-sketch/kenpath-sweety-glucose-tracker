const express = require('express');
const authService = require('../services/authService');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = await authService.register(req.body || {});
    res.status(201).json(data);
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = await authService.login(req.body || {});
    res.json(data);
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const data = await authService.refresh(req.body?.refreshToken);
    res.json(data);
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await authService.logout(req.body?.refreshToken);
    res.status(204).send();
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: authService.publicUser(req.user) });
  }),
);

module.exports = router;
