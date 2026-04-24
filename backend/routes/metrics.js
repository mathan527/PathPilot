const express = require('express');
const store = require('../db/store');
const router = express.Router();

/** GET /metrics — Aggregate metrics across all simulations */
router.get('/', (_req, res) => {
  const sims = store.simulations;
  if (sims.length === 0) return res.json({ message: 'No simulations recorded yet', metrics: {} });

  const totalRuns    = sims.length;
  const avgDistance  = sims.reduce((s, r) => s + (r.totalDistance || 0), 0) / totalRuns;
  const avgFuel      = sims.reduce((s, r) => s + (r.totalFuel || 0), 0) / totalRuns;
  const avgEfficiency = sims.reduce((s, r) => s + (r.efficiencyScore || 0), 0) / totalRuns;
  const totalDeliveries = sims.reduce((s, r) => s + (r.totalDeliveries || 0), 0);

  // Per-algorithm breakdown
  const byAlgorithm = {};
  sims.forEach(s => {
    const algo = s.algorithm || 'unknown';
    if (!byAlgorithm[algo]) byAlgorithm[algo] = { runs: 0, totalDist: 0, totalFuel: 0 };
    byAlgorithm[algo].runs++;
    byAlgorithm[algo].totalDist += s.totalDistance || 0;
    byAlgorithm[algo].totalFuel += s.totalFuel || 0;
  });

  Object.keys(byAlgorithm).forEach(k => {
    byAlgorithm[k].avgDistance = byAlgorithm[k].totalDist / byAlgorithm[k].runs;
    byAlgorithm[k].avgFuel = byAlgorithm[k].totalFuel / byAlgorithm[k].runs;
  });

  res.json({
    totalRuns,
    totalDeliveries,
    avgDistance:   parseFloat(avgDistance.toFixed(2)),
    avgFuel:       parseFloat(avgFuel.toFixed(2)),
    avgEfficiency: parseFloat(avgEfficiency.toFixed(2)),
    byAlgorithm
  });
});

module.exports = router;
