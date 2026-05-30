const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const urlRoutes = require('./routes/urlRoutes');
const statsRoutes = require('./routes/statsRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();

// ── Security & Middleware ─────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static Files (Frontend UI) ────────────────────────────────────
app.use(express.static(path.join(__dirname, '../public')));

// ── Health Check (used by monitoring & load balancers) ────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ── API Routes ────────────────────────────────────────────────────
app.use('/api/urls', urlRoutes);
app.use('/api/stats', statsRoutes);

// ── Short URL Redirect — must be AFTER api routes ─────────────────
// Handles GET /:shortCode → redirects to original URL
const { redirectUrl } = require('./controllers/urlController');
app.get('/:shortCode', redirectUrl);

// ── Error Handlers ────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Database & Server Start ───────────────────────────────────────
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/urlshortener';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
