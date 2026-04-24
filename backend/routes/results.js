const express = require('express');
const store = require('../db/store');
const router = express.Router();

/** GET /results — List all simulation results (paginated) */
router.get('/', (req, res) => {
  const page  = parseInt(req.query.page  ?? 1);
  const limit = parseInt(req.query.limit ?? 20);
  const offset = (page - 1) * limit;
  const items = store.simulations.slice(offset, offset + limit).map(s => ({
    id: s.id, name: s.name, algorithm: s.algorithm, vehicleType: s.vehicleType,
    totalDistance: s.totalDistance, totalDeliveries: s.totalDeliveries,
    efficiencyScore: s.efficiencyScore, agentCount: s.agentCount, createdAt: s.createdAt
  }));
  res.json({ page, limit, total: store.simulations.length, items });
});

/** GET /results/:id — Get a specific simulation */
router.get('/:id', (req, res) => {
  const sim = store.simulations.find(s => s.id === req.params.id);
  if (!sim) return res.status(404).json({ error: 'Not found' });
  res.json(sim);
});

/** DELETE /results/:id — Remove a simulation */
router.delete('/:id', (req, res) => {
  const idx = store.simulations.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  store.simulations.splice(idx, 1);
  store.agentLogs = store.agentLogs.filter(l => l.simulationId !== req.params.id);
  res.json({ success: true });
});

module.exports = router;
