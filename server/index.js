require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const convertRoutes = require('./routes/convert');
const historyRoutes = require('./routes/history');
const userRoutes = require('./routes/user');
const voiceRoutes = require('./routes/voice');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/convert', convertRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/user', userRoutes);
app.use('/api/voice', voiceRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'THOR AI Online', version: '1.0.0' }));

app.listen(PORT, () => {
  console.log(`\n🚀 THOR AI Server running on port ${PORT}`);
  console.log(`   http://localhost:${PORT}\n`);
});