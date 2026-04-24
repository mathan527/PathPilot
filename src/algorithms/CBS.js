/**
 * Conflict-Based Search (CBS) — Multi-Agent Pathfinding
 *
 * Ensures no two agents occupy the same cell at the same time step.
 * Uses a two-level search:
 *   High level: constraint tree (CT) — resolves conflicts between agents
 *   Low level:  space-time A* for each agent under its constraints
 *
 * When CBS is disabled (feature flag off), falls back to independent A*.
 * Reference: Sharon et al., "Conflict-based search for optimal multi-agent path finding", AIJ 2015
 */

import AStarAlgorithm from './AStar.js';

class CBSAlgorithm {
  constructor(grid) {
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;
    this.astar = new AStarAlgorithm(grid);
  }

  /**
   * Space-Time A* — finds a path for one agent respecting a set of constraints.
   * Constraints are { agentId, row, col, timeStep } — cell is forbidden at that time.
   *
   * @param {Object} start      - { row, col }
   * @param {Object} goal       - { row, col }
   * @param {Array}  constraints - [{ row, col, timeStep }] for this specific agent
   * @param {number} maxTime    - max time horizon (prevents infinite loops)
   * @returns {Array} path - ordered array of { row, col, t }
   */
  spaceTimeAStar(start, goal, constraints = [], maxTime = 200) {
    const forbidden = new Set(
      constraints.map(c => `${c.row},${c.col},${c.timeStep}`)
    );

    // State: { row, col, t, g, f, parent }
    const startState = { row: start.row, col: start.col, t: 0, g: 0, parent: null };
    startState.f = this._heuristic(startState, goal);

    const openList = [startState];
    const closed = new Set();

    while (openList.length > 0) {
      // Sort by f cost (min-heap approximation with sort)
      openList.sort((a, b) => a.f - b.f);
      const current = openList.shift();

      const key = `${current.row},${current.col},${current.t}`;
      if (closed.has(key)) continue;
      closed.add(key);

      // Goal check
      if (current.row === goal.row && current.col === goal.col) {
        return this._reconstructSpaceTimePath(current);
      }

      if (current.t >= maxTime) continue;

      const nextT = current.t + 1;

      // Generate successors: 4 moves + wait-in-place
      const moves = [
        { row: current.row - 1, col: current.col },
        { row: current.row + 1, col: current.col },
        { row: current.row, col: current.col - 1 },
        { row: current.row, col: current.col + 1 },
        { row: current.row, col: current.col } // wait
      ];

      for (const move of moves) {
        if (
          move.row < 0 || move.row >= this.rows ||
          move.col < 0 || move.col >= this.cols
        ) continue;

        if (this.grid[move.row][move.col].type === 'obstacle') continue;

        const moveKey = `${move.row},${move.col},${nextT}`;
        if (closed.has(moveKey)) continue;

        // Check constraint
        if (forbidden.has(`${move.row},${move.col},${nextT}`)) continue;

        const g = current.g + (this.grid[move.row][move.col].weight || 1);
        const successor = {
          row: move.row,
          col: move.col,
          t: nextT,
          g,
          f: g + this._heuristic(move, goal),
          parent: current
        };

        openList.push(successor);
      }
    }

    // No path found — return direct A* fallback (no time dimension)
    const fallback = this.astar.findPath(start, goal);
    return fallback.path.map((cell, t) => ({ ...cell, t }));
  }

  _heuristic(a, b) {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
  }

  _reconstructSpaceTimePath(state) {
    const path = [];
    let cur = state;
    while (cur) {
      path.unshift({ ...this.grid[cur.row][cur.col], t: cur.t });
      cur = cur.parent;
    }
    return path;
  }

  /**
   * Detect the first vertex conflict across all agent paths.
   * A conflict occurs when two agents occupy the same cell at the same time.
   * @param {Object} paths - { agentId: [{ row, col, t }] }
   * @returns {{ agentA, agentB, row, col, timeStep } | null}
   */
  detectConflict(paths) {
    const agentIds = Object.keys(paths);
    const maxLen = Math.max(...agentIds.map(id => paths[id].length));

    for (let t = 0; t < maxLen; t++) {
      const occupancy = new Map(); // "row,col" → agentId

      for (const id of agentIds) {
        const path = paths[id];
        const cell = t < path.length ? path[t] : path[path.length - 1]; // agent waits at goal
        const cellKey = `${cell.row},${cell.col}`;

        if (occupancy.has(cellKey)) {
          return {
            agentA: occupancy.get(cellKey),
            agentB: id,
            row: cell.row,
            col: cell.col,
            timeStep: t
          };
        }
        occupancy.set(cellKey, id);
      }
    }

    return null; // No conflict
  }

  /**
   * Main CBS solver.
   * @param {Array} agentConfigs - [{ id, start: { row, col }, goal: { row, col } }]
   * @param {number} maxNodes - CT expansion limit to avoid infinite search
   * @returns {{ agentPaths, conflicts, resolved, method }}
   */
  solve(agentConfigs, maxNodes = 100) {
    if (agentConfigs.length === 0) {
      return { agentPaths: {}, conflicts: [], resolved: true, method: 'cbs' };
    }

    // Root CT node: no constraints, compute individual A* paths
    const root = {
      constraints: {}, // { agentId: [{ row, col, timeStep }] }
      paths: {},
      cost: 0
    };

    agentConfigs.forEach(agent => { root.constraints[agent.id] = []; });

    for (const agent of agentConfigs) {
      root.paths[agent.id] = this.spaceTimeAStar(
        agent.start,
        agent.goal,
        root.constraints[agent.id]
      );
    }

    root.cost = this._sumOfCosts(root.paths);

    // Best-first search over CT
    const openNodes = [root];
    let nodesExpanded = 0;

    while (openNodes.length > 0 && nodesExpanded < maxNodes) {
      openNodes.sort((a, b) => a.cost - b.cost);
      const node = openNodes.shift();
      nodesExpanded++;

      const conflict = this.detectConflict(node.paths);

      if (!conflict) {
        // Solution found!
        return {
          agentPaths: node.paths,
          conflicts: [],
          resolved: true,
          method: 'cbs',
          nodesExpanded
        };
      }

      // Branch: add constraint for each conflicting agent
      for (const conflictAgent of [conflict.agentA, conflict.agentB]) {
        const childConstraints = {};
        agentConfigs.forEach(a => {
          childConstraints[a.id] = [...(node.constraints[a.id] || [])];
        });

        // Add constraint: conflictAgent cannot be at (row,col) at timeStep
        childConstraints[conflictAgent].push({
          row: conflict.row,
          col: conflict.col,
          timeStep: conflict.timeStep
        });

        const childPaths = { ...node.paths };
        const agentConfig = agentConfigs.find(a => a.id === conflictAgent);

        if (agentConfig) {
          childPaths[conflictAgent] = this.spaceTimeAStar(
            agentConfig.start,
            agentConfig.goal,
            childConstraints[conflictAgent]
          );
        }

        openNodes.push({
          constraints: childConstraints,
          paths: childPaths,
          cost: this._sumOfCosts(childPaths)
        });
      }
    }

    // CBS exceeded node limit — return best available paths with conflicts noted
    openNodes.sort((a, b) => a.cost - b.cost);
    const best = openNodes[0] || root;
    return {
      agentPaths: best.paths,
      conflicts: [this.detectConflict(best.paths)].filter(Boolean),
      resolved: false,
      method: 'cbs-approximate',
      nodesExpanded
    };
  }

  /**
   * Independent A* fallback for each agent (no conflict resolution).
   * Used when ENABLE_CBS feature flag is false.
   */
  independentAStar(agentConfigs) {
    const agentPaths = {};
    for (const agent of agentConfigs) {
      const result = this.astar.findPath(agent.start, agent.goal);
      agentPaths[agent.id] = result.path.map((cell, t) => ({ ...cell, t }));
    }
    return { agentPaths, conflicts: [], resolved: false, method: 'independent-astar' };
  }

  _sumOfCosts(paths) {
    return Object.values(paths).reduce((sum, path) => sum + path.length, 0);
  }
}

export default CBSAlgorithm;
