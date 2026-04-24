/**
 * 2-opt Route Optimization Algorithm
 * Iteratively reverses sub-segments of a route to reduce total distance.
 * Acts as a post-processor on top of Greedy nearest-neighbor ordering.
 *
 * Time Complexity: O(n² * iterations)
 * Guaranteed to be at least as good as Greedy output.
 */

class TwoOptAlgorithm {
  constructor(grid) {
    this.grid = grid;
  }

  /**
   * Euclidean distance between two grid cells
   * (Manhattan is used for A* cost, Euclidean here for route scoring)
   */
  distance(a, b) {
    return Math.sqrt(Math.pow(a.row - b.row, 2) + Math.pow(a.col - b.col, 2));
  }

  /**
   * Compute total route distance for an ordered list of waypoints
   * @param {Array} route - array of { row, col } nodes
   */
  routeDistance(route) {
    let total = 0;
    for (let i = 0; i < route.length - 1; i++) {
      total += this.distance(route[i], route[i + 1]);
    }
    return total;
  }

  /**
   * Reverse the sub-array from index i+1 to j (inclusive)
   * @param {Array} route
   * @param {number} i
   * @param {number} j
   */
  reverseSegment(route, i, j) {
    const newRoute = [...route];
    let left = i + 1;
    let right = j;
    while (left < right) {
      [newRoute[left], newRoute[right]] = [newRoute[right], newRoute[left]];
      left++;
      right--;
    }
    return newRoute;
  }

  /**
   * Main 2-opt optimization loop
   * @param {Object} start       - { row, col } depot/restaurant node
   * @param {Array}  deliveries  - array of delivery point nodes
   * @param {number} maxIter     - max improvement iterations (default: 100)
   * @returns {{ route, totalDistance, greedyDistance, improvement, iterations, success }}
   */
  optimize(start, deliveries, maxIter = 100) {
    if (!deliveries || deliveries.length === 0) {
      return {
        route: [start],
        totalDistance: 0,
        greedyDistance: 0,
        improvement: 0,
        iterations: 0,
        success: false
      };
    }

    if (deliveries.length === 1) {
      const route = [start, deliveries[0]];
      const dist = this.routeDistance(route);
      return {
        route,
        totalDistance: dist,
        greedyDistance: dist,
        improvement: 0,
        iterations: 0,
        success: true
      };
    }

    // Build initial route using greedy nearest-neighbor (same as Greedy.js)
    const unvisited = [...deliveries];
    let current = start;
    const greedyRoute = [start];

    while (unvisited.length > 0) {
      let nearest = null;
      let minDist = Infinity;
      let nearestIdx = -1;

      for (let i = 0; i < unvisited.length; i++) {
        const d = this.distance(current, unvisited[i]);
        if (d < minDist) {
          minDist = d;
          nearest = unvisited[i];
          nearestIdx = i;
        }
      }

      greedyRoute.push(nearest);
      unvisited.splice(nearestIdx, 1);
      current = nearest;
    }

    const greedyDistance = this.routeDistance(greedyRoute);

    // ---- 2-opt improvement phase ----
    let improved = true;
    let iterations = 0;
    let bestRoute = greedyRoute;
    let bestDistance = greedyDistance;

    while (improved && iterations < maxIter) {
      improved = false;
      iterations++;

      for (let i = 0; i < bestRoute.length - 2; i++) {
        for (let j = i + 2; j < bestRoute.length; j++) {
          // Cost of current edges: (i→i+1) and (j→j+1 if exists)
          const currentCost =
            this.distance(bestRoute[i], bestRoute[i + 1]) +
            (j + 1 < bestRoute.length
              ? this.distance(bestRoute[j], bestRoute[j + 1])
              : 0);

          // Cost after 2-opt swap: (i→j) and (i+1→j+1 if exists)
          const newCost =
            this.distance(bestRoute[i], bestRoute[j]) +
            (j + 1 < bestRoute.length
              ? this.distance(bestRoute[i + 1], bestRoute[j + 1])
              : 0);

          if (newCost < currentCost - 1e-10) {
            bestRoute = this.reverseSegment(bestRoute, i, j);
            bestDistance = this.routeDistance(bestRoute);
            improved = true;
          }
        }
      }
    }

    const improvement = ((greedyDistance - bestDistance) / greedyDistance) * 100;

    return {
      route: bestRoute,
      totalDistance: bestDistance,
      greedyDistance,
      improvement: Math.max(0, improvement), // always non-negative
      iterations,
      numberOfDeliveries: deliveries.length,
      success: true
    };
  }
}

export default TwoOptAlgorithm;
