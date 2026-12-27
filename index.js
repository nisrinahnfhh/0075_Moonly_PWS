require('dotenv').config();
const express = require('express');
const cors = require('cors');
const docs = require('./docs/swagger');
const auth = require('./middleware/auth');
const db = require('./models');
const { initDb } = db;

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Moonly API berjalan. Dokumentasi di /api-docs' }));

app.get('/health', async (req, res) => {
  const start = Date.now();
  let dbStatus = 'disconnected';
  let dbError = null;

  try {
    if (db.sequelize && typeof db.sequelize.authenticate === 'function') {
      await db.sequelize.authenticate();
    } else {
      await initDb();
    }
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'disconnected';
    dbError = process.env.NODE_ENV === 'production' ? undefined : err.message;
  }

  const latencyMs = Date.now() - start;
  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      latencyMs,
      ...(dbError ? { error: dbError } : {}),
    },
  });
});

app.use(docs);

app.use(async (req, res, next) => {
  try {
    await initDb();
    next();
  } catch (e) {
    next(e);
  }
});

app.use('/auth', require('./routes/authRoutes'));
app.use('/cycles', auth, require('./routes/cycleRoutes'));
app.use('/logs', auth, require('./routes/logRoutes'));
app.use('/symptoms', auth, require('./routes/symptomRoutes'));
app.use('/reminders', auth, require('./routes/reminderRoutes'));
app.use('/profile', auth, require('./routes/profileRoutes'));

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

app.use((err, req, res, next) => {
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Data sudah ada' });
  }
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Moonly API berjalan di port ${PORT}`));
}

module.exports = app;