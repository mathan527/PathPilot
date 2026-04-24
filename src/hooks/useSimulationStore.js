/**
 * useSimulationStore — Simulation History & Replay State
 *
 * Stores history of simulation runs (in-memory, max 20 runs).
 * Enables step-by-step replay of saved simulations.
 * Serializable to JSON for export.
 */

import { useState, useCallback, useRef } from 'react';

const MAX_SAVED_RUNS = 20;

export function useSimulationStore() {
  // Saved simulation runs: [{ id, name, timestamp, gridSnapshot, agentSnapshots, metrics, steps }]
  const [savedRuns, setSavedRuns] = useState(() => {
    try {
      const saved = localStorage.getItem('ai-delivery-pro-runs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Current replay state
  const [replayState, setReplayState] = useState(null); // { run, stepIndex, isPlaying }
  const replayInterval = useRef(null);

  /**
   * Save a completed simulation run.
   * @param {{ gridSnapshot, agents, metrics, algorithmResults, gridSize }} runData
   * @param {string} name - optional custom name
   */
  const saveRun = useCallback((runData, name = null) => {
    const run = {
      id: Date.now().toString(),
      name: name || `Run ${new Date().toLocaleTimeString()}`,
      timestamp: new Date().toISOString(),
      gridSize: runData.gridSize,
      gridSnapshot: runData.gridSnapshot,  // serialized grid at end of sim
      agents: runData.agents,
      metrics: runData.metrics,
      algorithmResults: runData.algorithmResults,
      // Full step-by-step agent position snapshots for replay
      steps: runData.steps || []
    };

    setSavedRuns(prev => {
      const next = [run, ...prev].slice(0, MAX_SAVED_RUNS);
      try { localStorage.setItem('ai-delivery-pro-runs', JSON.stringify(next)); } catch {}
      return next;
    });

    return run.id;
  }, []);

  /**
   * Delete a saved run by id.
   */
  const deleteRun = useCallback((id) => {
    setSavedRuns(prev => {
      const next = prev.filter(r => r.id !== id);
      try { localStorage.setItem('ai-delivery-pro-runs', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  /**
   * Start replaying a saved run.
   * @param {string} runId
   * @param {Function} onStep - called each step with agent positions
   * @param {number}  speedMs - ms between steps
   */
  const startReplay = useCallback((runId, onStep, speedMs = 300) => {
    const run = savedRuns.find(r => r.id === runId);
    if (!run || run.steps.length === 0) return;

    stopReplay();
    setReplayState({ run, stepIndex: 0, isPlaying: true });

    let idx = 0;
    replayInterval.current = setInterval(() => {
      if (idx >= run.steps.length) {
        clearInterval(replayInterval.current);
        setReplayState(prev => prev ? { ...prev, isPlaying: false } : null);
        return;
      }
      onStep(run.steps[idx], idx, run.steps.length);
      setReplayState(prev => prev ? { ...prev, stepIndex: idx } : null);
      idx++;
    }, speedMs);
  }, [savedRuns]);

  /** Stop current replay */
  const stopReplay = useCallback(() => {
    if (replayInterval.current) {
      clearInterval(replayInterval.current);
      replayInterval.current = null;
    }
    setReplayState(null);
  }, []);

  /**
   * Export all saved runs as a JSON download.
   */
  const exportJSON = useCallback(() => {
    const data = JSON.stringify({ runs: savedRuns, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-delivery-pro-simulations-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [savedRuns]);

  /**
   * Clear all saved runs.
   */
  const clearAllRuns = useCallback(() => {
    setSavedRuns([]);
    localStorage.removeItem('ai-delivery-pro-runs');
  }, []);

  return {
    savedRuns,
    saveRun,
    deleteRun,
    startReplay,
    stopReplay,
    exportJSON,
    clearAllRuns,
    replayState
  };
}

export default useSimulationStore;
