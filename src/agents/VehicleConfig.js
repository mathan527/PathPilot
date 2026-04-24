/**
 * Vehicle Configuration
 * Defines vehicle profiles with performance and constraint characteristics.
 * Used by AgentManager and AnalyticsDashboard for realistic simulation.
 */

/** @type {Record<string, VehicleProfile>} */
export const VEHICLE_TYPES = {
  bike: {
    id: 'bike',
    name: 'Bike',
    icon: '🚲',
    color: '#10b981',   // emerald
    speedFactor: 1.5,   // moves 1.5x faster than base speed
    fuelCapacity: 100,  // km equivalent (battery %)
    fuelPerStep: 0.5,   // battery drain per grid step
    canUseTrafficLane: true,
    maxPayload: 1,      // deliveries per trip
    description: 'Fast, eco-friendly, restricted to small packages'
  },
  car: {
    id: 'car',
    name: 'Car',
    icon: '🚗',
    color: '#3b82f6',   // blue
    speedFactor: 1.0,   // base speed
    fuelCapacity: 200,  // fuel units
    fuelPerStep: 1.2,   // higher fuel cost in traffic zones (multiplied by cell weight)
    canUseTrafficLane: false,
    maxPayload: 4,      // deliveries per trip
    description: 'Higher capacity, affected by traffic zones'
  },
  truck: {
    id: 'truck',
    name: 'Truck',
    icon: '🚚',
    color: '#f59e0b',   // amber
    speedFactor: 0.7,   // slower
    fuelCapacity: 500,
    fuelPerStep: 2.5,
    canUseTrafficLane: false,
    maxPayload: 10,
    description: 'Large capacity bulk deliveries, slow in urban areas'
  }
};

/**
 * Calculate effective step cost for a vehicle on a cell.
 * @param {string} vehicleType - 'bike' | 'car' | 'truck'
 * @param {Object} cell        - { weight: number, type: string }
 */
export function getStepCost(vehicleType, cell) {
  const vehicle = VEHICLE_TYPES[vehicleType] || VEHICLE_TYPES.car;
  const trafficMultiplier = cell.type === 'traffic'
    ? (vehicleType === 'bike' ? 0.8 : cell.weight || 1)
    : 1;
  return vehicle.fuelPerStep * trafficMultiplier;
}

/**
 * Check if a vehicle has enough fuel for a remaining route.
 * @param {Object} agent       - { fuelRemaining, vehicleType }
 * @param {number} stepsLeft
 */
export function hasSufficientFuel(agent, stepsLeft) {
  const vehicle = VEHICLE_TYPES[agent.vehicleType] || VEHICLE_TYPES.car;
  return agent.fuelRemaining >= vehicle.fuelPerStep * stepsLeft;
}

export default VEHICLE_TYPES;
