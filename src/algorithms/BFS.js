/**
 * Breadth-First Search Algorithm
 * For comparison with A* in unweighted scenarios
 */

class BFSAlgorithm {
  constructor(grid) {
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;
  }

  // Get valid neighbors
  getNeighbors(cell) {
    const neighbors = [];
    const directions = [
      [-1, 0], [1, 0], [0, -1], [0, 1]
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

  // Reconstruct path
  reconstructPath(cameFrom, current) {
    const path = [current];
    while (cameFrom.has(current)) {
      current = cameFrom.get(current);
      path.unshift(current);
    }
    return path;
  }

  // Main BFS algorithm
  findPath(start, goal) {
    const queue = [start];
    const visited = new Set([start]);
    const cameFrom = new Map();
    const explored = [];

    while (queue.length > 0) {
      const current = queue.shift();
      explored.push(current);

      if (current === goal) {
        const path = this.reconstructPath(cameFrom, current);
        return {
          path: path,
          explored: explored,
          distance: path.length - 1,
          success: true
        };
      }

      for (const neighbor of this.getNeighbors(current)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          cameFrom.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }

    return {
      path: [],
      explored: explored,
      distance: Infinity,
      success: false
    };
  }
}

export default BFSAlgorithm;
