const express = require('express');
const store = require('../db/store');
const router = express.Router();

/** GET /agents — List all agent logs, optionally filtered by simulationId */
router.get('/', (req, res) => {
  const { simulationId } = req.query;
  const logs = simulationId
    ? store.agentLogs.filter(l => l.simulationId === simulationId)
    : store.agentLogs.slice(0, 100);
  res.json({ total: logs.length, agents: logs });
});

module.exports = router;
