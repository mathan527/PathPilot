/**
 * Minimum Spanning Tree Algorithm (Prim's)
 * Optimizes delivery network cost
 */

class MSTAlgorithm {
  constructor(grid) {
    this.grid = grid;
  }

  // Calculate Manhattan distance
  manhattanDistance(node1, node2) {
    return Math.abs(node1.row - node2.row) + Math.abs(node1.col - node2.col);
  }

  // Build MST using Prim's algorithm
  buildMST(nodes) {
    if (!nodes || nodes.length === 0) {
      return {
        edges: [],
        totalCost: 0,
        nodes: [],
        success: false
      };
    }

    if (nodes.length === 1) {
      return {
        edges: [],
        totalCost: 0,
        nodes: nodes,
        success: true
      };
    }

    const mstEdges = [];
    const visited = new Set();
    const minCost = new Map();
    const parent = new Map();

    // Start with first node
    const startNode = nodes[0];
    visited.add(startNode);

    // Initialize costs
    for (const node of nodes) {
      if (node !== startNode) {
        minCost.set(node, Infinity);
        parent.set(node, null);
      }
    }

    // Update costs for neighbors of start node
    for (const node of nodes) {
      if (node !== startNode) {
        const cost = this.manhattanDistance(startNode, node);
        minCost.set(node, cost);
        parent.set(node, startNode);
      }
    }

    // Main MST loop
    while (visited.size < nodes.length) {
      // Find minimum cost edge
      let minNode = null;
      let minEdgeCost = Infinity;

      for (const node of nodes) {
        if (!visited.has(node) && minCost.get(node) < minEdgeCost) {
          minEdgeCost = minCost.get(node);
          minNode = node;
        }
      }

      if (!minNode) break;

      // Add edge to MST
      visited.add(minNode);
      const parentNode = parent.get(minNode);

      if (parentNode) {
        mstEdges.push({
          from: parentNode,
          to: minNode,
          cost: minEdgeCost
        });
      }

      // Update costs for neighbors
      for (const node of nodes) {
        if (!visited.has(node)) {
          const cost = this.manhattanDistance(minNode, node);
          if (cost < minCost.get(node)) {
            minCost.set(node, cost);
            parent.set(node, minNode);
          }
        }
      }
    }

    const totalCost = mstEdges.reduce((sum, edge) => sum + edge.cost, 0);

    return {
      edges: mstEdges,
      totalCost: totalCost,
      nodes: Array.from(visited),
      numberOfEdges: mstEdges.length,
      success: true
    };
  }
}

export default MSTAlgorithm;
