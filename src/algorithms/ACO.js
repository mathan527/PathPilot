/**
 * Ant Colony Optimization (ACO) — Delivery Route Optimization
 * Phase 7 (Optional Advanced Algorithm)
 *
 * Simulates foraging behavior of ants to find near-optimal TSP routes.
 * Shorter paths accumulate more pheromone and attract more ants.
 *
 * Parameters:
 *   numAnts    - colony size (default: 20)
 *   iterations - number of ACO cycles (default: 50)
 *   alpha      - pheromone importance factor (default: 1.0)
 *   beta       - heuristic (distance) importance factor (default: 2.0)
 *   rho        - pheromone evaporation rate (default: 0.1)
 *   Q          - pheromone deposit constant (default: 100)
 */

class ACOAlgorithm {
  constructor(grid, {
    numAnts = 20,
    iterations = 50,
    alpha = 1.0,
    beta = 2.0,
    rho = 0.1,
    Q = 100
  } = {}) {
    this.grid = grid;
    this.numAnts = numAnts;
    this.iterations = iterations;
    this.alpha = alpha;
    this.beta = beta;
    this.rho = rho;
    this.Q = Q;
  }

  /** Euclidean distance between two nodes */
  distance(a, b) {
    return Math.sqrt(Math.pow(a.row - b.row, 2) + Math.pow(a.col - b.col, 2)) || 1e-6;
  }

  /** Build distance matrix between all nodes (start + deliveries) */
  buildDistanceMatrix(nodes) {
    const n = nodes.length;
    const dist = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        dist[i][j] = this.distance(nodes[i], nodes[j]);
    return dist;
  }

  /** Probabilistic next-city selection using pheromone + heuristic */
  selectNext(current, unvisited, pheromone, dist) {
    const n = unvisited.length;
    const probs = new Array(n).fill(0);
    let total = 0;

    for (let i = 0; i < n; i++) {
      const j = unvisited[i];
      const tau = Math.pow(pheromone[current][j], this.alpha);
      const eta = Math.pow(1.0 / dist[current][j], this.beta);
      probs[i] = tau * eta;
      total += probs[i];
    }

    // Roulette wheel selection
    const rand = Math.random() * total;
    let cumulative = 0;
    for (let i = 0; i < n; i++) {
      cumulative += probs[i];
      if (cumulative >= rand) return unvisited[i];
    }
    return unvisited[unvisited.length - 1];
  }

  /** Calculate total tour distance from index sequence */
  tourDistance(tour, dist) {
    let total = 0;
    for (let i = 0; i < tour.length - 1; i++)
      total += dist[tour[i]][tour[i + 1]];
    return total;
  }

  /**
   * Run ACO optimization.
   * @param {Object} start      - restaurant/depot node { row, col }
   * @param {Array}  deliveries - delivery point nodes [{ row, col }]
   * @returns {{ route, totalDistance, bestIteration, iterations, improvement, success }}
   */
  optimize(start, deliveries) {
    if (!deliveries || deliveries.length === 0) {
      return { route: [start], totalDistance: 0, success: false };
    }

    // Nodes: index 0 = start/depot, rest = deliveries
    const nodes = [start, ...deliveries];
    const n = nodes.length;
    const dist = this.buildDistanceMatrix(nodes);

    // Initialize pheromone matrix uniformly
    const pheromone = Array.from({ length: n }, () =>
      new Array(n).fill(1.0 / n)
    );

    let bestTour = null;
    let bestDistance = Infinity;
    let bestIteration = 0;

    for (let iter = 0; iter < this.iterations; iter++) {
      const antTours = [];

      // Each ant constructs a tour
      for (let ant = 0; ant < this.numAnts; ant++) {
        const visited = [0]; // Always start at depot (index 0)
        const unvisited = Array.from({ length: n - 1 }, (_, i) => i + 1);

        while (unvisited.length > 0) {
          const current = visited[visited.length - 1];
          const next = this.selectNext(current, unvisited, pheromone, dist);
          visited.push(next);
          unvisited.splice(unvisited.indexOf(next), 1);
        }

        antTours.push(visited);
      }

      // Pheromone evaporation
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          pheromone[i][j] *= (1 - this.rho);

      // Pheromone deposit
      for (const tour of antTours) {
        const tourDist = this.tourDistance(tour, dist);
        const deposit = this.Q / tourDist;

        for (let k = 0; k < tour.length - 1; k++) {
          pheromone[tour[k]][tour[k + 1]] += deposit;
          pheromone[tour[k + 1]][tour[k]] += deposit;
        }

        if (tourDist < bestDistance) {
          bestDistance = tourDist;
          bestTour = tour;
          bestIteration = iter;
        }
      }
    }

    // Convert index tour back to node route
    const route = bestTour ? bestTour.map(idx => nodes[idx]) : nodes;

    // Calculate greedy baseline for improvement %
    let greedyDist = 0;
    let cur = 0;
    const remaining = new Set(Array.from({ length: n - 1 }, (_, i) => i + 1));
    while (remaining.size > 0) {
      let nearest = -1, minD = Infinity;
      for (const j of remaining) {
        if (dist[cur][j] < minD) { minD = dist[cur][j]; nearest = j; }
      }
      greedyDist += minD;
      remaining.delete(nearest);
      cur = nearest;
    }

    const improvement = ((greedyDist - bestDistance) / greedyDist) * 100;

    return {
      route,
      totalDistance: bestDistance,
      greedyDistance: greedyDist,
      improvement: Math.max(0, improvement),
      bestIteration,
      iterations: this.iterations,
      numberOfDeliveries: deliveries.length,
      success: true
    };
  }
}

export default ACOAlgorithm;
