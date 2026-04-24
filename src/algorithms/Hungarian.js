/**
 * Hungarian Algorithm for Optimal Multi-Agent Task Assignment
 *
 * Solves the assignment problem: given N agents and M tasks,
 * find the minimum-cost assignment (each agent gets at most one "primary" task cluster).
 *
 * When agents < tasks: tasks are distributed round-robin after initial assignment.
 * When ENABLE_HUNGARIAN flag is false: greedy fallback is used instead.
 *
 * Time Complexity: O(n³) where n = max(agents, tasks)
 */

class HungarianAlgorithm {
  /**
   * Build a cost matrix [agents x tasks] using Manhattan distance.
   * @param {Array} agents  - array of { id, currentPosition: { row, col } }
   * @param {Array} tasks   - array of delivery point { row, col } nodes
   * @returns {number[][]}
   */
  buildCostMatrix(agents, tasks) {
    return agents.map(agent =>
      tasks.map(task =>
        Math.abs(agent.currentPosition.row - task.row) +
        Math.abs(agent.currentPosition.col - task.col)
      )
    );
  }

  /**
   * Core Hungarian algorithm implementation (Munkres / Kuhn's method).
   * Works on a square n×n matrix; we pad rectangular matrices as needed.
   * @param {number[][]} costMatrix
   * @returns {number[]} assignment — assignment[i] = j means agent i is assigned task j
   */
  _solve(costMatrix) {
    const n = costMatrix.length;
    // Work on a copy to avoid mutations
    const C = costMatrix.map(row => [...row]);

    // Step 1: Row reduction — subtract row minimum
    for (let i = 0; i < n; i++) {
      const rowMin = Math.min(...C[i]);
      for (let j = 0; j < n; j++) C[i][j] -= rowMin;
    }

    // Step 2: Column reduction — subtract col minimum
    for (let j = 0; j < n; j++) {
      let colMin = Infinity;
      for (let i = 0; i < n; i++) colMin = Math.min(colMin, C[i][j]);
      for (let i = 0; i < n; i++) C[i][j] -= colMin;
    }

    const starred = Array.from({ length: n }, () => new Array(n).fill(0));
    const primed  = Array.from({ length: n }, () => new Array(n).fill(0));
    const rowCover = new Array(n).fill(false);
    const colCover = new Array(n).fill(false);

    // Step 3: Star zeroes (one per row/col)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (C[i][j] === 0 && !rowCover[i] && !colCover[j]) {
          starred[i][j] = 1;
          rowCover[i] = true;
          colCover[j] = true;
        }
      }
    }
    rowCover.fill(false);
    colCover.fill(false);

    // Helper: Cover columns with starred zeroes
    const coverStarredCols = () => {
      colCover.fill(false);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          if (starred[i][j] === 1) colCover[j] = true;
    };

    coverStarredCols();

    // Main loop
    // eslint-disable-next-line no-constant-condition
    while (true) {
      // Check if done (all columns covered)
      if (colCover.filter(Boolean).length === n) break;

      // Find an uncovered zero → prime it
      let primeRow = -1, primeCol = -1;
      outer: for (let i = 0; i < n; i++) {
        if (rowCover[i]) continue;
        for (let j = 0; j < n; j++) {
          if (C[i][j] === 0 && !colCover[j]) {
            primed[i][j] = 1;
            primeRow = i;
            primeCol = j;
            break outer;
          }
        }
      }

      if (primeRow === -1) {
        // No uncovered zero → adjust matrix
        let minVal = Infinity;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++)
            if (!rowCover[i] && !colCover[j])
              minVal = Math.min(minVal, C[i][j]);

        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            if (rowCover[i]) C[i][j] += minVal;
            if (!colCover[j]) C[i][j] -= minVal;
          }
        continue;
      }

      // Find starred zero in primed row
      let starCol = -1;
      for (let j = 0; j < n; j++)
        if (starred[primeRow][j] === 1) { starCol = j; break; }

      if (starCol === -1) {
        // Build augmenting path
        const path = [[primeRow, primeCol]];
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const [, lastCol] = path[path.length - 1];
          let starRow = -1;
          for (let i = 0; i < n; i++)
            if (starred[i][lastCol] === 1) { starRow = i; break; }
          if (starRow === -1) break;
          path.push([starRow, lastCol]);

          const [lastRow] = path[path.length - 1];
          let primCol = -1;
          for (let j = 0; j < n; j++)
            if (primed[lastRow][j] === 1) { primCol = j; break; }
          path.push([lastRow, primCol]);
        }

        // Flip stars along path
        for (const [r, c] of path) {
          starred[r][c] = starred[r][c] === 1 ? 0 : 1;
        }

        primed.forEach(row => row.fill(0));
        rowCover.fill(false);
        coverStarredCols();
      } else {
        // Cover prime row, uncover star column
        rowCover[primeRow] = true;
        colCover[starCol] = false;
      }
    }

    // Extract assignment
    const assignment = new Array(n).fill(-1);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (starred[i][j] === 1) assignment[i] = j;

    return assignment;
  }

  /**
   * Assign tasks to agents optimally.
   * @param {Array} agents    - [{ id, currentPosition }]
   * @param {Array} tasks     - [{ row, col, ...}]
   * @returns {{ assignments: Object, totalCost: number, method: string }}
   *   assignments = { agentId: [task, ...], ... }
   */
  assign(agents, tasks) {
    if (agents.length === 0 || tasks.length === 0) {
      return { assignments: {}, totalCost: 0, method: 'none' };
    }

    const n = agents.length;
    const m = tasks.length;
    const size = Math.max(n, m);

    // Pad cost matrix to square with large sentinel values
    const raw = this.buildCostMatrix(agents, tasks);
    const padded = Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) =>
        i < n && j < m ? raw[i][j] : 1e6
      )
    );

    const assignment = this._solve(padded);

    // Build result map: agentId → [tasks]
    const assignments = {};
    agents.forEach(a => { assignments[a.id] = []; });

    let totalCost = 0;
    const assignedTasks = new Set();

    for (let i = 0; i < n; i++) {
      const taskIdx = assignment[i];
      if (taskIdx < m) {
        assignments[agents[i].id].push(tasks[taskIdx]);
        assignedTasks.add(taskIdx);
        totalCost += raw[i][taskIdx];
      }
    }

    // Distribute remaining tasks (when tasks > agents) round-robin by proximity
    const unassigned = tasks.filter((_, idx) => !assignedTasks.has(idx));
    unassigned.forEach((task, i) => {
      const agentId = agents[i % n].id;
      assignments[agentId].push(task);
    });

    return { assignments, totalCost, method: 'hungarian' };
  }

  /**
   * Greedy fallback: assign nearest task to each agent in turn.
   * Used when ENABLE_HUNGARIAN flag is off.
   */
  greedyAssign(agents, tasks) {
    const remaining = [...tasks];
    const assignments = {};
    agents.forEach(a => { assignments[a.id] = []; });

    for (const agent of agents) {
      if (remaining.length === 0) break;
      remaining.sort((a, b) => {
        const dA = Math.abs(a.row - agent.currentPosition.row) + Math.abs(a.col - agent.currentPosition.col);
        const dB = Math.abs(b.row - agent.currentPosition.row) + Math.abs(b.col - agent.currentPosition.col);
        return dA - dB;
      });
      assignments[agent.id].push(remaining.shift());
    }

    // Any leftover tasks go to agent 0
    if (agents.length > 0) {
      remaining.forEach(t => assignments[agents[0].id].push(t));
    }

    return { assignments, totalCost: null, method: 'greedy-fallback' };
  }
}

export default HungarianAlgorithm;
