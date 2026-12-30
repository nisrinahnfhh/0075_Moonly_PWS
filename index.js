// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const docs = require('./docs/swagger');
// const auth = require('./middleware/auth');
// const { initDb } = require('./models');

// const app = express();
// app.use(cors());
// app.use(express.json());

// app.get('/', (req, res) => res.json({ message: 'Moonly API berjalan. Dokumentasi di /api-docs' }));
// app.use(docs);

// app.use(async (req, res, next) => {
//   try {
//     await initDb();
//     next();
//   } catch (e) {
//     next(e);
//   }
// });

// app.use('/auth', require('./routes/authRoutes'));
// app.use('/cycles', auth, require('./routes/cycleRoutes'));
// app.use('/logs', auth, require('./routes/logRoutes'));
// app.use('/symptoms', auth, require('./routes/symptomRoutes'));
// app.use('/reminders', auth, require('./routes/reminderRoutes'));
// app.use('/profile', auth, require('./routes/profileRoutes'));

// app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

// app.use((err, req, res, next) => {
//   if (err.name === 'SequelizeUniqueConstraintError') {
//     return res.status(409).json({ message: 'Data sudah ada' });
//   }
//   console.error(err);
//   res.status(500).json({ message: 'Terjadi kesalahan pada server' });
// });

// if (require.main === module) {
//   const PORT = process.env.PORT || 3000;
//   app.listen(PORT, () => console.log(`Moonly API berjalan di port ${PORT}`));
// }

// module.exports = app;

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const docs = require('./docs/swagger');
const auth = require('./middleware/auth');
const { initDb, sequelize } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Moonly API berjalan. Dokumentasi di /api-docs' }));

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Cek status liveness API
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Proses API berjalan normal
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 uptime:
 *                   type: number
 *                   example: 123.45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * @openapi
 * /ready:
 *   get:
 *     summary: Cek kesiapan koneksi database Sequelize
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Database siap digunakan
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ready
 *                 db:
 *                   type: string
 *                   example: connected
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       503:
 *         description: Database belum siap atau gagal terhubung
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: not_ready
 *                 db:
 *                   type: string
 *                   example: disconnected
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get('/ready', async (req, res) => {
  const timestamp = new Date().toISOString();

  if (!sequelize) {
    return res.status(503).json({ status: 'not_ready', db: 'unavailable', timestamp });
  }

  try {
    await sequelize.authenticate();
    return res.json({ status: 'ready', db: 'connected', timestamp });
  } catch (err) {
    console.error('Readiness check gagal:', err);
    return res.status(503).json({ status: 'not_ready', db: 'disconnected', timestamp });
  }
});

app.use(docs);

app.use(async (req, res, next) => {
  app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();
});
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