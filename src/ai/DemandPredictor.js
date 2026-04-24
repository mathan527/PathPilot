/**
 * Demand Predictor — AI-Powered Heatmap & Order Density Forecasting
 *
 * Records delivery history per grid cell across simulation time steps.
 * Uses linear regression over time-step buckets to predict next demand spikes.
 * Generates a normalized heatmap weight matrix for overlay on GridCanvas.
 *
 * Usage:
 *   const predictor = new DemandPredictor(gridSize);
 *   predictor.record(cell, timeStep);        // called after each delivery
 *   const heatmap = predictor.getHeatmap();  // 2D array [0..1]
 *   const predicted = predictor.predict(nextTimeStep); // forecast heatmap
 */

class DemandPredictor {
  /**
   * @param {number} gridSize - grid dimensions (gridSize × gridSize)
   * @param {number} bucketSize - time steps per bucket for regression (default: 10)
   */
  constructor(gridSize, bucketSize = 10) {
    this.gridSize = gridSize;
    this.bucketSize = bucketSize;

    // history[row][col] = [{ bucket, count }]  — cumulative demand per time bucket
    this.history = Array.from({ length: gridSize }, () =>
      Array.from({ length: gridSize }, () => [])
    );

    // Flat demand counts for quick access
    this.demandMatrix = Array.from({ length: gridSize }, () =>
      new Array(gridSize).fill(0)
    );

    this.totalRecords = 0;
    this.maxDemand = 0;
  }

  /**
   * Record a delivery event at a grid cell.
   * @param {{ row, col }} cell
   * @param {number} timeStep - current simulation time step
   */
  record(cell, timeStep = 0) {
    const { row, col } = cell;
    if (row < 0 || row >= this.gridSize || col < 0 || col >= this.gridSize) return;

    const bucket = Math.floor(timeStep / this.bucketSize);
    const cellHistory = this.history[row][col];

    // Find or create bucket entry
    const existingBucket = cellHistory.find(b => b.bucket === bucket);
    if (existingBucket) {
      existingBucket.count++;
    } else {
      cellHistory.push({ bucket, count: 1 });
    }

    this.demandMatrix[row][col]++;
    this.totalRecords++;
    this.maxDemand = Math.max(this.maxDemand, this.demandMatrix[row][col]);
  }

  /**
   * Get current normalized heatmap [0..1].
   * @returns {number[][]} gridSize × gridSize matrix
   */
  getHeatmap() {
    return this.demandMatrix.map(row =>
      row.map(count => (this.maxDemand > 0 ? count / this.maxDemand : 0))
    );
  }

  /**
   * Simple linear regression: y = mx + b
   * @param {Array} points - [{ x, y }]
   * @returns {{ m, b }}
   */
  _linearRegression(points) {
    if (points.length < 2) return { m: 0, b: points[0]?.y || 0 };
    const n = points.length;
    const sumX  = points.reduce((s, p) => s + p.x, 0);
    const sumY  = points.reduce((s, p) => s + p.y, 0);
    const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
    const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);
    const denom = n * sumX2 - sumX * sumX;
    if (denom === 0) return { m: 0, b: sumY / n };
    const m = (n * sumXY - sumX * sumY) / denom;
    const b = (sumY - m * sumX) / n;
    return { m, b };
  }

  /**
   * Predict demand heatmap for a future time step using linear regression.
   * @param {number} futureTimeStep
   * @returns {number[][]} normalized predicted heatmap [0..1]
   */
  predict(futureTimeStep) {
    const futureBucket = Math.floor(futureTimeStep / this.bucketSize);
    const predicted = Array.from({ length: this.gridSize }, () =>
      new Array(this.gridSize).fill(0)
    );
    let maxPredicted = 0;

    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const cellHistory = this.history[row][col];
        if (cellHistory.length === 0) {
          predicted[row][col] = 0;
          continue;
        }

        const points = cellHistory.map(b => ({ x: b.bucket, y: b.count }));
        const { m, b } = this._linearRegression(points);
        const forecastCount = Math.max(0, m * futureBucket + b);
        predicted[row][col] = forecastCount;
        maxPredicted = Math.max(maxPredicted, forecastCount);
      }
    }

    // Normalize
    return predicted.map(row =>
      row.map(val => (maxPredicted > 0 ? val / maxPredicted : 0))
    );
  }

  /**
   * Get top N hotspot cells sorted by demand.
   * @param {number} n
   * @returns {Array<{ row, col, count, intensity }>}
   */
  getHotspots(n = 5) {
    const cells = [];
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const count = this.demandMatrix[row][col];
        if (count > 0) cells.push({ row, col, count });
      }
    }
    cells.sort((a, b) => b.count - a.count);
    return cells.slice(0, n).map(c => ({
      ...c,
      intensity: this.maxDemand > 0 ? c.count / this.maxDemand : 0
    }));
  }

  /** Reset all demand history */
  reset() {
    this.history = Array.from({ length: this.gridSize }, () =>
      Array.from({ length: this.gridSize }, () => [])
    );
    this.demandMatrix = Array.from({ length: this.gridSize }, () =>
      new Array(this.gridSize).fill(0)
    );
    this.totalRecords = 0;
    this.maxDemand = 0;
  }

  /** Serialize for save/restore */
  toJSON() {
    return {
      gridSize: this.gridSize,
      demandMatrix: this.demandMatrix,
      totalRecords: this.totalRecords,
      maxDemand: this.maxDemand
    };
  }
}

export default DemandPredictor;
