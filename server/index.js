// =============================================================
//  Bharty Reads – Express server entry point
// =============================================================
require('dotenv').config(); // load .env variables FIRST

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');

// Route modules
const authRoutes    = require('./routes/authRoutes');
const bookRoutes    = require('./routes/bookRoutes');
const myBooksRoutes = require('./routes/myBooksRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes   = require('./routes/adminRoutes');

// Scheduled job (daily cleanup)
const { startCleanupJob } = require('./jobs/cleanupJob');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────
app.use(helmet());                       // security headers
app.use(cors());                         // allow cross-origin calls from the React app
app.use(express.json({ limit: '1mb' })); // parse JSON bodies (keep small – uploads use multipart)

// ─── Simple request logger (dev only) ───────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ─── Health check ─────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ status: 'ok', app: 'Bharty Reads API' });
});

// ─── API routes ───────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/books',   bookRoutes);
app.use('/api/my-books', myBooksRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin',    adminRoutes);

// ─── 404 for unknown API paths ────────────────────────────────
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// ─── Global error handler ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

// ─── Start server + cron job ──────────────────────────────────
app.listen(PORT, () => {
  console.log(`📚 Bharty Reads API running on http://localhost:${PORT}`);
  startCleanupJob(); // register the daily DB cleanup cron
});
