const express = require('express');
const { v4: uuidv4 } = require('uuid');
const store = require('../db/store');
const router = express.Router();

/** POST /simulate — Save a new simulation run */
router.post('/', (req, res) => {
  try {
    const {
      name, gridSize, algorithm, vehicleType,
      totalDistance, totalDeliveries, totalFuel,
      efficiencyScore, timeElapsed, agents = [], metrics = {}, gridSnapshot
    } = req.body;

    const sim = {
      id: uuidv4(),
      name: name || `Simulation ${new Date().toLocaleTimeString()}`,
      gridSize: gridSize || 20,
      algorithm: algorithm || 'astar',
      vehicleType: vehicleType || 'car',
      totalDistance: totalDistance || 0,
      totalDeliveries: totalDeliveries || 0,
      totalFuel: totalFuel || 0,
      efficiencyScore: efficiencyScore || 0,
      timeElapsed: timeElapsed || 0,
      agentCount: agents.length,
      metrics,
      gridSnapshot,
      agents,
      createdAt: new Date().toISOString()
    };

    store.simulations.unshift(sim); // newest first
    if (store.simulations.length > 100) store.simulations.pop(); // cap at 100

    // Save agent logs separately
    agents.forEach(agent => {
      store.agentLogs.push({ ...agent, simulationId: sim.id, createdAt: sim.createdAt });
    });

    res.status(201).json({ success: true, id: sim.id, simulation: sim });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
