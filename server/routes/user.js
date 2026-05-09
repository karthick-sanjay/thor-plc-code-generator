const express = require('express');
const authMiddleware = require('../middleware/auth');
const { users } = require('../models/store');

const router = express.Router();

router.get('/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, plan: user.plan, createdAt: user.createdAt });
});

router.put('/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (req.body.name) user.name = req.body.name;
  res.json({ id: user.id, name: user.name, email: user.email, plan: user.plan });
});

module.exports = router;
