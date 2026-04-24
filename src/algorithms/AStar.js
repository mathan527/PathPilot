/**
 * A* Pathfinding Algorithm
 * Uses Manhattan distance heuristic for optimal pathfinding
 */

class AStarAlgorithm {
  constructor(grid) {
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;
  }

  // Manhattan distance heuristic
  manhattanDistance(node1, node2) {
    return Math.abs(node1.row - node2.row) + Math.abs(node1.col - node2.col);
  }

  // Get valid neighbors of a cell
  getNeighbors(cell) {
    const neighbors = [];
    const directions = [
      [-1, 0], // Up
      [1, 0],  // Down
      [0, -1], // Left
      [0, 1]   // Right
    ];

    for (const [dRow, dCol] of directions) {
      const newRow = cell.row + dRow;
      const newCol = cell.col + dCol;

      if (
        newRow >= 0 &&
        newRow < this.rows &&
        newCol >= 0 &&
        newCol < this.cols &&
        this.grid[newRow][newCol].type !== 'obstacle'
      ) {
        neighbors.push(this.grid[newRow][newCol]);
      }
    }

    return neighbors;
  }

  // Reconstruct path from start to goal
  reconstructPath(cameFrom, current) {
    const path = [current];
    while (cameFrom.has(current)) {
      current = cameFrom.get(current);
      path.unshift(current);
    }
    return path;
  }

  // Main A* algorithm
  findPath(start, goal) {
    const openSet = new Set([start]);
    const closedSet = new Set();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();
    const explored = [];

    // Initialize scores
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const cell = this.grid[row][col];
        gScore.set(cell, Infinity);
        fScore.set(cell, Infinity);
      }
    }

    gScore.set(start, 0);
    fScore.set(start, this.manhattanDistance(start, goal));

    while (openSet.size > 0) {
      // Find node with lowest f score
      let current = null;
      let lowestF = Infinity;

      for (const node of openSet) {
        const f = fScore.get(node);
        if (f < lowestF) {
          lowestF = f;
          current = node;
        }
      }

      // Goal reached
      if (current === goal) {
        return {
          path: this.reconstructPath(cameFrom, current),
          explored: explored,
          distance: gScore.get(goal),
          success: true
        };
      }

      openSet.delete(current);
      closedSet.add(current);
      explored.push(current);

      // Check neighbors
      for (const neighbor of this.getNeighbors(current)) {
        if (closedSet.has(neighbor)) continue;

        const weight = neighbor.weight || 1;
        const tentativeGScore = gScore.get(current) + weight;

        if (!openSet.has(neighbor)) {
          openSet.add(neighbor);
        } else if (tentativeGScore >= gScore.get(neighbor)) {
          continue;
        }

        cameFrom.set(neighbor, current);
        gScore.set(neighbor, tentativeGScore);
        fScore.set(neighbor, gScore.get(neighbor) + this.manhattanDistance(neighbor, goal));
      }
    }

    // No path found
    return {
      path: [],
      explored: explored,
      distance: Infinity,
      success: false
    };
  }
}

export default AStarAlgorithm;
