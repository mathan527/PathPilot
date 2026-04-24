/**
 * Map Adapter — Grid ↔ Real-World Coordinate Abstraction
 *
 * Provides a clean abstraction layer between the internal grid coordinate
 * system and real-world lat/lng coordinates. The grid simulation remains
 * the primary rendering system; real coords are metadata for Phase 3+.
 *
 * Usage:
 *   const adapter = new MapAdapter({ originLat: 12.9716, originLng: 77.5946, cellSizeMeters: 100 });
 *   const { lat, lng } = adapter.gridToLatLng(5, 10);
 *   const { row, col } = adapter.latLngToGrid(12.9756, 77.6046);
 */

const EARTH_RADIUS_M = 6_371_000; // meters

class MapAdapter {
  /**
   * @param {{
   *   originLat     : number  - lat of grid (0,0) corner
   *   originLng     : number  - lng of grid (0,0) corner
   *   cellSizeMeters: number  - real-world meters per grid cell (default: 100)
   *   gridSize      : number  - grid dimensions (default: 20)
   * }} options
   */
  constructor({
    originLat      = 12.9716,  // Default: Bengaluru, India
    originLng      = 77.5946,
    cellSizeMeters = 100,
    gridSize       = 20
  } = {}) {
    this.originLat      = originLat;
    this.originLng      = originLng;
    this.cellSizeMeters = cellSizeMeters;
    this.gridSize       = gridSize;

    // Pre-compute degree-per-meter at this latitude
    this.metersPerDegLat = (Math.PI / 180) * EARTH_RADIUS_M;           // ~111,320 m/deg
    this.metersPerDegLng = this.metersPerDegLat * Math.cos(originLat * Math.PI / 180);
  }

  /**
   * Convert grid (row, col) → real-world { lat, lng }
   * Row 0 = top (north), col 0 = left (west)
   * @returns {{ lat, lng }}
   */
  gridToLatLng(row, col) {
    const deltaLat = -(row * this.cellSizeMeters) / this.metersPerDegLat;
    const deltaLng =  (col * this.cellSizeMeters) / this.metersPerDegLng;
    return {
      lat: this.originLat + deltaLat,
      lng: this.originLng + deltaLng
    };
  }

  /**
   * Convert real-world { lat, lng } → nearest grid { row, col }
   * @returns {{ row, col }} — clamped to grid bounds
   */
  latLngToGrid(lat, lng) {
    const deltaLat = lat - this.originLat;
    const deltaLng = lng - this.originLng;
    const rawRow = -(deltaLat * this.metersPerDegLat) / this.cellSizeMeters;
    const rawCol =  (deltaLng * this.metersPerDegLng) / this.cellSizeMeters;
    return {
      row: Math.max(0, Math.min(this.gridSize - 1, Math.round(rawRow))),
      col: Math.max(0, Math.min(this.gridSize - 1, Math.round(rawCol)))
    };
  }

  /**
   * Haversine distance between two lat/lng points in metres.
   * @returns {number} distance in meters
   */
  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = EARTH_RADIUS_M;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /**
   * Convert grid Manhattan distance to approximate real-world meters.
   * @param {number} gridDistance - steps in grid units
   */
  gridDistanceToMeters(gridDistance) {
    return gridDistance * this.cellSizeMeters;
  }

  /**
   * Get bounding box for the entire grid as { north, south, east, west } lat/lng.
   */
  getBoundingBox() {
    const sw = this.gridToLatLng(this.gridSize - 1, 0);
    const ne = this.gridToLatLng(0, this.gridSize - 1);
    return {
      north: ne.lat,
      south: sw.lat,
      east:  ne.lng,
      west:  sw.lng
    };
  }

  /**
   * Serialize adapter configuration for save/restore.
   */
  toJSON() {
    return {
      originLat:      this.originLat,
      originLng:      this.originLng,
      cellSizeMeters: this.cellSizeMeters,
      gridSize:       this.gridSize
    };
  }
}

export default MapAdapter;
