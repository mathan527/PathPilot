/**
 * Feature Flags — Centralized toggle system for all new features.
 * Toggle any flag to ON/OFF without breaking existing functionality.
 *
 * Usage (React hook):
 *   const { flags, setFlag } = useFeatureFlags();
 *   if (flags.ENABLE_TWO_OPT) { ... }
 */

import { useState, useCallback } from 'react';

/** Default flag configuration */
export const DEFAULT_FLAGS = {
  // Algorithm Upgrades
  ENABLE_TWO_OPT       : true,   // 2-opt TSP optimization
  ENABLE_HUNGARIAN     : true,   // Optimal multi-agent task assignment
  ENABLE_CBS           : true,   // Conflict-Based Search multi-agent pathfinding
  ENABLE_ACO           : false,  // Ant Colony Optimization (Phase 7, off by default)

  // AI Features
  ENABLE_RL_AGENT      : true,   // Q-Learning reinforcement learning agent
  ENABLE_DEMAND_HEATMAP: true,   // Demand prediction heatmap overlay

  // Real-World Extensions
  ENABLE_VEHICLE_TYPES : true,   // Bike / Car / Truck vehicle profiles
  ENABLE_MAP_ADAPTER   : false,  // Real-world coordinate mapping (future)

  // Analytics
  ENABLE_ADVANCED_ANALYTICS: true,  // Fuel, efficiency, utilization metrics
  ENABLE_ALGO_COMPARISON   : true,  // Algorithm comparison charts

  // Product Features
  ENABLE_SAVE_REPLAY   : true,   // Save & replay simulations
  ENABLE_PDF_EXPORT    : true,   // PDF report export

  // Backend
  ENABLE_BACKEND       : false,  // Node.js backend (requires backend server running)
};

/**
 * React hook for feature flag state management.
 * Persists to localStorage so flags survive page refreshes.
 */
export function useFeatureFlags() {
  const [flags, setFlags] = useState(() => {
    try {
      const saved = localStorage.getItem('ai-delivery-pro-flags');
      return saved ? { ...DEFAULT_FLAGS, ...JSON.parse(saved) } : { ...DEFAULT_FLAGS };
    } catch {
      return { ...DEFAULT_FLAGS };
    }
  });

  const setFlag = useCallback((key, value) => {
    setFlags(prev => {
      const next = { ...prev, [key]: value };
      try { localStorage.setItem('ai-delivery-pro-flags', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const resetFlags = useCallback(() => {
    localStorage.removeItem('ai-delivery-pro-flags');
    setFlags({ ...DEFAULT_FLAGS });
  }, []);

  return { flags, setFlag, resetFlags };
}

export default useFeatureFlags;
