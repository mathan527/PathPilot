/**
 * AI-Delivery-Pro Backend Server
 * Node.js + Express REST API
 *
 * Endpoints:
 *   POST /simulate        — save a simulation run
 *   GET  /results         — list all simulation results
 *   GET  /results/:id     — get specific result
 *   GET  /agents          — list agent logs
 *   GET  /metrics         — aggregate metrics
 *   DELETE /results/:id   — delete a simulation
 *
 * Start: npm start  (or npm run dev for watch mode)
 * Requires: .env with DATABASE_URL set (optional — works without DB using in-memory store)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const simulateRouter = require('./routes/simulate');
const resultsRouter  = require('./routes/results');
const agentsRouter   = require('./routes/agents');
const metricsRouter  = require('./routes/metrics');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json({ limit: '10mb' }));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '2.0.0', timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/simulate', simulateRouter);
app.use('/results',  resultsRouter);
app.use('/agents',   agentsRouter);
app.use('/metrics',  metricsRouter);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚚 AI-Delivery-Pro backend running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
});

module.exports = app;
