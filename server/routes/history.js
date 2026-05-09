const express = require('express');
const authMiddleware = require('../middleware/auth');
const { history } = require('../models/store');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const userHistory = history
    .filter(h => h.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(userHistory);
});

router.delete('/:id', authMiddleware, (req, res) => {
  const idx = history.findIndex(h => h.id === req.params.id && h.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  history.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
