/**
 * AgentManager — Multi-Agent Lifecycle & Task Dispatch
 *
 * Responsibilities:
 *  1. Create agents with proper vehicle profiles
 *  2. Assign tasks via Hungarian algorithm (or greedy fallback)
 *  3. Run CBS conflict resolution on computed paths
 *  4. Tick agents forward one time step at a time
 *  5. Expose status for analytics
 */

import HungarianAlgorithm from '../algorithms/Hungarian.js';
import CBSAlgorithm from '../algorithms/CBS.js';
import AStarAlgorithm from '../algorithms/AStar.js';
import { VEHICLE_TYPES, getStepCost } from './VehicleConfig.js';

const AGENT_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

class AgentManager {
  /**
   * @param {Object[][]} grid         - 2D grid array
   * @param {Object}     featureFlags - from useFeatureFlags
   */
  constructor(grid, featureFlags = {}) {
    this.grid = grid;
    this.flags = featureFlags;
    this.hungarian = new HungarianAlgorithm();
    this.cbs = new CBSAlgorithm(grid);
    this.astar = new AStarAlgorithm(grid);
    this.agents = [];
    this.reservationTable = new Map(); // "row,col,t" → agentId
  }

  /**
   * Initialize agents from configuration.
   * @param {Array} agentConfigs  - [{ id, vehicleType, startPosition }]
   * @param {Array} tasks         - delivery point nodes [{ row, col }]
   * @param {Object} restaurant   - { row, col } depot
   * @returns {Array} agents
   */
  initialize(agentConfigs, tasks, restaurant) {
    // 1️⃣ Task Assignment
    const agentsForAssignment = agentConfigs.map(cfg => ({
      id: cfg.id,
      currentPosition: cfg.startPosition || restaurant
    }));

    let taskAssignments;
    if (this.flags.ENABLE_HUNGARIAN) {
      taskAssignments = this.hungarian.assign(agentsForAssignment, tasks);
    } else {
      taskAssignments = this.hungarian.greedyAssign(agentsForAssignment, tasks);
    }

    // 2️⃣ Compute paths for each agent's assigned tasks (chained A*)
    const cbsInputs = [];

    this.agents = agentConfigs.map((cfg, idx) => {
      const vehicleType = cfg.vehicleType || 'car';
      const vehicle = VEHICLE_TYPES[vehicleType] || VEHICLE_TYPES.car;
      const assignedTasks = taskAssignments.assignments[cfg.id] || [];

      // Chain: depot → task1 → task2 → ...
      let fullPath = [];
      let currentPos = cfg.startPosition || restaurant;

      for (const task of assignedTasks) {
        const result = this.astar.findPath(currentPos, task);
        if (result.success && result.path.length > 0) {
          // Avoid duplicating the junction point
          const segment = fullPath.length > 0 ? result.path.slice(1) : result.path;
          fullPath = [...fullPath, ...segment];
          currentPos = task;
        }
      }

      if (cbsInputs.length === 0 && assignedTasks.length > 0) {
        // For CBS we use the first task as goal (simplified for display)
        cbsInputs.push({
          id: cfg.id,
          start: cfg.startPosition || restaurant,
          goal: assignedTasks[assignedTasks.length - 1] || restaurant
        });
      }

      const agent = {
        id: cfg.id,
        name: cfg.name || `Agent ${idx + 1}`,
        vehicleType,
        vehicle,
        color: cfg.color || AGENT_COLORS[idx % AGENT_COLORS.length],
        currentPosition: { ...(cfg.startPosition || restaurant) },
        path: fullPath,
        cbsPath: [],        // filled in after CBS
        pathIndex: 0,
        status: 'ready',
        deliveriesCompleted: 0,
        distanceTraveled: 0,
        fuelRemaining: vehicle.fuelCapacity,
        fuelUsed: 0,
        assignedTasks,
        timeSteps: 0,
        efficiency: 0
      };

      return agent;
    });

    // 3️⃣ CBS Conflict Resolution (optional)
    if (this.flags.ENABLE_CBS && agentConfigs.length > 1) {
      try {
        const cbsConfigs = this.agents.map(a => ({
          id: a.id,
          start: a.currentPosition,
          goal: a.assignedTasks.length > 0
            ? a.assignedTasks[a.assignedTasks.length - 1]
            : a.currentPosition
        }));

        const cbsResult = this.cbs.solve(cbsConfigs);

        this.agents.forEach(agent => {
          if (cbsResult.agentPaths[agent.id]) {
            agent.cbsPath = cbsResult.agentPaths[agent.id];
          }
        });
      } catch (e) {
        console.warn('[AgentManager] CBS failed, using independent paths:', e.message);
      }
    }

    return this.agents;
  }

  /**
   * Advance all agents one time step.
   * Respects CBS paths when available; falls back to pre-computed A* path.
   * Updates fuel consumption.
   * @returns {{ agents, allCompleted, stepEvents }}
   */
  tick() {
    let allCompleted = true;
    const stepEvents = [];

    this.agents = this.agents.map(agent => {
      if (agent.status === 'completed') return agent;

      const useCBSPath = this.flags.ENABLE_CBS && agent.cbsPath.length > 0;
      const activePath = useCBSPath ? agent.cbsPath : agent.path;

      if (!activePath || agent.pathIndex >= activePath.length - 1) {
        stepEvents.push({ type: 'completed', agentId: agent.id });
        return { ...agent, status: 'completed' };
      }

      allCompleted = false;
      const nextIndex = agent.pathIndex + 1;
      const nextCell = activePath[nextIndex];
      const gridCell = this.grid[nextCell.row]?.[nextCell.col] || nextCell;

      // Fuel consumption
      const fuelCost = getStepCost(agent.vehicleType, gridCell);
      const newFuel = Math.max(0, agent.fuelRemaining - fuelCost);

      // Check if delivery reached
      const isDelivery = gridCell.type === 'delivery' ||
        agent.assignedTasks.some(t => t.row === nextCell.row && t.col === nextCell.col);

      if (isDelivery) {
        stepEvents.push({ type: 'delivery', agentId: agent.id, position: nextCell });
      }

      const isLast = nextIndex >= activePath.length - 1;

      return {
        ...agent,
        currentPosition: { row: nextCell.row, col: nextCell.col },
        pathIndex: nextIndex,
        status: isLast ? 'completed' : 'moving',
        distanceTraveled: agent.distanceTraveled + 1,
        fuelRemaining: newFuel,
        fuelUsed: agent.fuelUsed + fuelCost,
        deliveriesCompleted: isDelivery
          ? agent.deliveriesCompleted + 1
          : agent.deliveriesCompleted,
        timeSteps: agent.timeSteps + 1
      };
    });

    return { agents: this.agents, allCompleted, stepEvents };
  }

  /**
   * Compute aggregate metrics across all agents.
   */
  getMetrics() {
    const totalDeliveries = this.agents.reduce((s, a) => s + a.deliveriesCompleted, 0);
    const totalDistance   = this.agents.reduce((s, a) => s + a.distanceTraveled, 0);
    const totalFuel       = this.agents.reduce((s, a) => s + a.fuelUsed, 0);
    const totalSteps      = this.agents.reduce((s, a) => s + a.timeSteps, 0);
    const activeAgents    = this.agents.filter(a => a.status !== 'completed').length;
    const utilization     = this.agents.length
      ? ((this.agents.length - activeAgents + 1e-3) / this.agents.length) * 100
      : 0;
    const efficiencyScore = totalDistance > 0
      ? Math.min(100, (totalDeliveries / (totalDistance * 0.1)) * 100)
      : 0;

    return {
      totalDeliveries,
      totalDistance,
      totalFuel: parseFloat(totalFuel.toFixed(2)),
      avgDeliveryTime: this.agents.length ? totalSteps / this.agents.length : 0,
      agentUtilization: parseFloat(utilization.toFixed(1)),
      efficiencyScore: parseFloat(efficiencyScore.toFixed(1)),
      activeAgents,
      completedAgents: this.agents.length - activeAgents
    };
  }

  getAgents() { return this.agents; }
}

export default AgentManager;
