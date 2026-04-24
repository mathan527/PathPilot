/**
 * Q-Learning Reinforcement Learning Agent
 *
 * Learns an optimal delivery policy by trial and error on the grid.
 * After training, the policy can be applied to navigate agents to delivery targets.
 *
 * State:   (agentRow, agentCol, targetRow, targetCol) — encoded as string key
 * Actions: 0=UP, 1=DOWN, 2=LEFT, 3=RIGHT (4 discrete moves)
 * Reward:  +100 delivery, -1 per step, -20 obstacle/border collision
 *
 * Used to COMPARE learned policy vs A* pathfinding.
 */

const ACTIONS = [
  { dRow: -1, dCol: 0,  name: 'UP'    },
  { dRow:  1, dCol: 0,  name: 'DOWN'  },
  { dRow:  0, dCol: -1, name: 'LEFT'  },
  { dRow:  0, dCol:  1, name: 'RIGHT' }
];

class QLearningAgent {
  /**
   * @param {Object[][]} grid         - 2D grid
   * @param {{
   *   alpha: number,    learning rate (0..1)
   *   gamma: number,    discount factor (0..1)
   *   epsilon: number,  initial exploration rate
   *   epsilonDecay: number,
   *   minEpsilon: number,
   *   maxStepsPerEpisode: number
   * }} config
   */
  constructor(grid, config = {}) {
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;

    this.alpha   = config.alpha   ?? 0.1;
    this.gamma   = config.gamma   ?? 0.95;
    this.epsilon = config.epsilon ?? 1.0;
    this.epsilonDecay   = config.epsilonDecay   ?? 0.995;
    this.minEpsilon     = config.minEpsilon     ?? 0.05;
    this.maxStepsPerEpisode = config.maxStepsPerEpisode ?? 200;

    // Q-table: Map<stateKey, [Q_UP, Q_DOWN, Q_LEFT, Q_RIGHT]>
    this.qTable = new Map();

    // Training metrics
    this.trainingHistory = [];  // [{ episode, reward, steps, epsilon }]
    this.isTrained = false;
    this.totalEpisodes = 0;
  }

  /** Encode state as compact string key */
  _stateKey(agentRow, agentCol, targetRow, targetCol) {
    return `${agentRow},${agentCol},${targetRow},${targetCol}`;
  }

  /** Get or initialize Q-values for a state */
  _getQ(key) {
    if (!this.qTable.has(key)) {
      this.qTable.set(key, [0, 0, 0, 0]);
    }
    return this.qTable.get(key);
  }

  /** Epsilon-greedy action selection */
  _selectAction(key) {
    if (Math.random() < this.epsilon) {
      return Math.floor(Math.random() * 4); // explore
    }
    const qVals = this._getQ(key);
    return qVals.indexOf(Math.max(...qVals)); // exploit
  }

  /** Apply action to position; returns new position + reward + done */
  _step(agentRow, agentCol, targetRow, targetCol, actionIdx) {
    const action = ACTIONS[actionIdx];
    const newRow = agentRow + action.dRow;
    const newCol = agentCol + action.dCol;

    // Out of bounds
    if (newRow < 0 || newRow >= this.rows || newCol < 0 || newCol >= this.cols) {
      return { row: agentRow, col: agentCol, reward: -20, done: false };
    }

    const cell = this.grid[newRow][newCol];

    // Obstacle
    if (cell.type === 'obstacle') {
      return { row: agentRow, col: agentCol, reward: -20, done: false };
    }

    // Delivery reached!
    if (newRow === targetRow && newCol === targetCol) {
      return { row: newRow, col: newCol, reward: 100, done: true };
    }

    // Traffic penalty
    const trafficPenalty = cell.type === 'traffic' ? -(cell.weight || 1) : 0;

    return {
      row: newRow,
      col: newCol,
      reward: -1 + trafficPenalty,
      done: false
    };
  }

  /**
   * Sample a random empty starting position for training episodes.
   */
  _randomEmptyCell() {
    const empties = [];
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++)
        if (this.grid[r][c].type === 'empty' || this.grid[r][c].type === 'restaurant')
          empties.push({ row: r, col: c });

    if (empties.length === 0) return { row: 0, col: 0 };
    return empties[Math.floor(Math.random() * empties.length)];
  }

  /**
   * Train the Q-Learning agent.
   * @param {Array}  targets          - delivery point nodes (goals)
   * @param {number} episodes         - number of training episodes
   * @param {Function} onProgress     - optional callback({ episode, percent, reward })
   * @returns {{ episodes, avgReward, finalEpsilon, qTableSize }}
   */
  train(targets, episodes = 500, onProgress = null) {
    if (!targets || targets.length === 0) {
      return { episodes: 0, avgReward: 0, finalEpsilon: this.epsilon, qTableSize: 0 };
    }

    let totalReward = 0;
    const reportEvery = Math.max(1, Math.floor(episodes / 20));

    for (let ep = 0; ep < episodes; ep++) {
      // Random start, random target
      let pos = this._randomEmptyCell();
      const target = targets[Math.floor(Math.random() * targets.length)];
      let epReward = 0;

      for (let step = 0; step < this.maxStepsPerEpisode; step++) {
        const stateKey = this._stateKey(pos.row, pos.col, target.row, target.col);
        const actionIdx = this._selectAction(stateKey);
        const { row: newRow, col: newCol, reward, done } = this._step(
          pos.row, pos.col, target.row, target.col, actionIdx
        );

        // Bellman update
        const nextKey = this._stateKey(newRow, newCol, target.row, target.col);
        const nextQ = done ? 0 : Math.max(...this._getQ(nextKey));
        const qVals = this._getQ(stateKey);
        qVals[actionIdx] += this.alpha * (reward + this.gamma * nextQ - qVals[actionIdx]);

        pos = { row: newRow, col: newCol };
        epReward += reward;

        if (done) break;
      }

      // Decay exploration
      this.epsilon = Math.max(this.minEpsilon, this.epsilon * this.epsilonDecay);
      totalReward += epReward;

      if (ep % reportEvery === 0) {
        const entry = {
          episode: ep,
          reward: epReward,
          steps: this.maxStepsPerEpisode,
          epsilon: parseFloat(this.epsilon.toFixed(4))
        };
        this.trainingHistory.push(entry);
        if (onProgress) {
          onProgress({
            episode: ep,
            percent: Math.round((ep / episodes) * 100),
            reward: epReward
          });
        }
      }
    }

    this.totalEpisodes += episodes;
    this.isTrained = true;

    return {
      episodes,
      avgReward: parseFloat((totalReward / episodes).toFixed(2)),
      finalEpsilon: parseFloat(this.epsilon.toFixed(4)),
      qTableSize: this.qTable.size
    };
  }

  /**
   * Run the trained policy from start to target.
   * @param {{ row, col }} start
   * @param {{ row, col }} target
   * @returns {{ path, steps, success, reward }}
   */
  runPolicy(start, target) {
    const path = [start];
    let pos = { ...start };
    let totalReward = 0;
    const maxSteps = this.maxStepsPerEpisode;

    for (let step = 0; step < maxSteps; step++) {
      const key = this._stateKey(pos.row, pos.col, target.row, target.col);
      const qVals = this._getQ(key);
      const actionIdx = qVals.indexOf(Math.max(...qVals));

      const { row: newRow, col: newCol, reward, done } = this._step(
        pos.row, pos.col, target.row, target.col, actionIdx
      );

      pos = { row: newRow, col: newCol };
      totalReward += reward;

      if (this.grid[newRow]?.[newCol]) {
        path.push({ ...this.grid[newRow][newCol] });
      } else {
        path.push({ row: newRow, col: newCol });
      }

      if (done) return { path, steps: step + 1, success: true, reward: totalReward };

      // Stuck detection: if we're not moving, break
      if (path.length > 3) {
        const last3 = path.slice(-3);
        if (last3.every(p => p.row === pos.row && p.col === pos.col)) break;
      }
    }

    return { path, steps: maxSteps, success: false, reward: totalReward };
  }

  /** Get training reward history for charts */
  getTrainingHistory() {
    return this.trainingHistory;
  }

  /** Serialize Q-table for save/restore */
  toJSON() {
    return {
      qTable: Object.fromEntries(this.qTable),
      epsilon: this.epsilon,
      totalEpisodes: this.totalEpisodes,
      isTrained: this.isTrained
    };
  }

  /** Restore Q-table from serialized state */
  fromJSON(data) {
    this.qTable = new Map(Object.entries(data.qTable));
    this.epsilon = data.epsilon;
    this.totalEpisodes = data.totalEpisodes;
    this.isTrained = data.isTrained;
  }
}

export default QLearningAgent;
