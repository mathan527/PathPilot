/**
 * Greedy Algorithm for Delivery Order Optimization
 * Always selects nearest unvisited delivery point
 */

class GreedyAlgorithm {
  constructor(grid) {
    this.grid = grid;
  }

  // Calculate Manhattan distance
  manhattanDistance(node1, node2) {
    return Math.abs(node1.row - node2.row) + Math.abs(node1.col - node2.col);
  }

  // Find optimal delivery order using greedy approach
  findDeliveryOrder(start, deliveryPoints) {
    if (!deliveryPoints || deliveryPoints.length === 0) {
      return {
        order: [],
        route: [start],
        totalDistance: 0,
        success: false
      };
    }

    const visited = new Set();
    const order = [];
    const route = [start];
    let current = start;
    let totalDistance = 0;

    // Greedy selection: always pick nearest unvisited point
    while (visited.size < deliveryPoints.length) {
      let nearest = null;
      let minDistance = Infinity;

      for (const point of deliveryPoints) {
        if (!visited.has(point)) {
          const distance = this.manhattanDistance(current, point);
          if (distance < minDistance) {
            minDistance = distance;
            nearest = point;
          }
        }
      }

      if (nearest) {
        visited.add(nearest);
        order.push(nearest);
        route.push(nearest);
        totalDistance += minDistance;
        current = nearest;
      }
    }

    return {
      order: order,
      route: route,
      totalDistance: totalDistance,
      numberOfDeliveries: deliveryPoints.length,
      success: true
    };
  }
}

export default GreedyAlgorithm;
