import React, { useState, useRef, useEffect, useCallback } from 'react';

// ── Error Boundary ───────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-8">
          <div className="text-center bg-red-900/20 border border-red-500 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-red-400 mb-4">⚠️ Something went wrong</h2>
            <button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
              🔄 Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Existing Components ───────────────────────────────────────────────────────
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import GridCanvas from './components/GridCanvas';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import SimulationController from './components/SimulationController';
import SimulationCompleteModal from './components/SimulationCompleteModal';
import ScenarioPanel from './components/ScenarioPanel';

// ── Existing Algorithms (untouched) ──────────────────────────────────────────
import AStarAlgorithm from './algorithms/AStar';
import GreedyAlgorithm from './algorithms/Greedy';
import MSTAlgorithm from './algorithms/MST';
import BFSAlgorithm from './algorithms/BFS';

// ── New Algorithms ────────────────────────────────────────────────────────────
import TwoOptAlgorithm from './algorithms/TwoOpt';
import ACOAlgorithm from './algorithms/ACO';

// ── AI Modules ────────────────────────────────────────────────────────────────
import DemandPredictor from './ai/DemandPredictor';
import QLearningAgent from './ai/QLearningAgent';

// ── Agent Manager ─────────────────────────────────────────────────────────────
import AgentManager from './agents/AgentManager';
import { VEHICLE_TYPES } from './agents/VehicleConfig';

// ── Hooks ─────────────────────────────────────────────────────────────────────
import { useFeatureFlags } from './hooks/useFeatureFlags';
import { useSimulationStore } from './hooks/useSimulationStore';

// ── Utilities ─────────────────────────────────────────────────────────────────
import { exportPDFReport, exportJSON } from './utils/exportUtils';

import './simulation-effects.css';

// ── Helper: sleep ─────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ─────────────────────────────────────────────────────────────────────────────
function App() {
  // ── Feature Flags ──────────────────────────────────────────────────────────
  const { flags, setFlag } = useFeatureFlags();

  // ── Grid & Simulation State ────────────────────────────────────────────────
  const [gridSize, setGridSize] = useState(20);
  const [currentMode, setCurrentMode] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const [algorithmResults, setAlgorithmResults] = useState({
    astar: null, greedy: null, mst: null, bfs: null,
    twoopt: null, aco: null, rl: null
  });

  const [simulation, setSimulation] = useState({
    isRunning: false, isPaused: false, isStepMode: false,
    speed: 200, currentStep: 0, totalSteps: 0,
    timeElapsed: 0, deliveriesCompleted: 0, startTime: null
  });

  const [agents, setAgents] = useState([]);
  const [agentMetrics, setAgentMetrics] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [simulationResults, setSimulationResults] = useState(null);

  // ── Vehicle & Scenario Config ──────────────────────────────────────────────
  const [vehicleType, setVehicleType] = useState('car');
  const [scenarioResults, setScenarioResults] = useState([]);

  // ── AI Module State ────────────────────────────────────────────────────────
  const [rlResult, setRlResult] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [isTrainingRL, setIsTrainingRL] = useState(false);

  // ── Refs ───────────────────────────────────────────────────────────────────
  const gridRef = useRef(null);
  const simulationInterval = useRef(null);
  const simulationStartTime = useRef(null);
  const agentManagerRef = useRef(null);
  const demandPredictorRef = useRef(null);

  // ── Simulation Store ───────────────────────────────────────────────────────
  const { saveRun, savedRuns, startReplay, stopReplay } = useSimulationStore();

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getGridData = () => gridRef.current?.getGridData() ?? null;

  // ── Run A* ─────────────────────────────────────────────────────────────────
  const runAStar = async () => {
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const astar = new AStarAlgorithm(gridData.grid);
    const result = astar.findPath(gridData.restaurant, gridData.deliveryPoints[0]);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current) {
      await gridRef.current.animateExploration(result.explored);
      await gridRef.current.animatePath(result.path);
    }
    setAlgorithmResults(p => ({ ...p, astar: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Run Greedy ─────────────────────────────────────────────────────────────
  const runGreedy = async () => {
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const greedy = new GreedyAlgorithm(gridData.grid);
    const result = greedy.findDeliveryOrder(gridData.restaurant, gridData.deliveryPoints);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current && result.route) await gridRef.current.animateRoute(result.route);
    setAlgorithmResults(p => ({ ...p, greedy: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Run MST ────────────────────────────────────────────────────────────────
  const runMST = async () => {
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const mst = new MSTAlgorithm(gridData.grid);
    const nodes = [gridData.restaurant, ...gridData.deliveryPoints];
    const result = mst.buildMST(nodes);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current && result.edges) await gridRef.current.animateMSTEdges(result.edges);
    setAlgorithmResults(p => ({ ...p, mst: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Run BFS ────────────────────────────────────────────────────────────────
  const runBFS = async () => {
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const bfs = new BFSAlgorithm(gridData.grid);
    const result = bfs.findPath(gridData.restaurant, gridData.deliveryPoints[0]);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current) {
      await gridRef.current.animateExploration(result.explored);
      await gridRef.current.animatePath(result.path);
    }
    setAlgorithmResults(p => ({ ...p, bfs: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Run 2-opt (NEW) ────────────────────────────────────────────────────────
  const runTwoOpt = async () => {
    if (!flags.ENABLE_TWO_OPT) return;
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const twoopt = new TwoOptAlgorithm(gridData.grid);
    const result = twoopt.optimize(gridData.restaurant, gridData.deliveryPoints);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current && result.route) await gridRef.current.animateRoute(result.route);
    setAlgorithmResults(p => ({ ...p, twoopt: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Run ACO (NEW, optional) ────────────────────────────────────────────────
  const runACO = async () => {
    if (!flags.ENABLE_ACO) return;
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsSimulating(true);
    const t0 = performance.now();
    const aco = new ACOAlgorithm(gridData.grid);
    const result = aco.optimize(gridData.restaurant, gridData.deliveryPoints);
    const time = (performance.now() - t0).toFixed(2);
    if (gridRef.current && result.route) await gridRef.current.animateRoute(result.route);
    setAlgorithmResults(p => ({ ...p, aco: { ...result, time } }));
    setIsSimulating(false);
  };

  // ── Train RL Agent (NEW) ────────────────────────────────────────────────────
  const trainRLAgent = async () => {
    if (!flags.ENABLE_RL_AGENT) return;
    const gridData = getGridData();
    if (!gridData?.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!'); return;
    }
    setIsTrainingRL(true);
    // Run in a microtask to keep UI responsive
    await sleep(10);
    const rl = new QLearningAgent(gridData.grid, { maxStepsPerEpisode: 150 });
    const result = rl.train(gridData.deliveryPoints, 300);
    result.trainingHistory = rl.getTrainingHistory();

    // Run the trained policy vs A*
    if (gridData.deliveryPoints.length > 0) {
      const policyResult = rl.runPolicy(gridData.restaurant, gridData.deliveryPoints[0]);
      result.policyPath = policyResult.path;
      result.policySuccess = policyResult.success;
      result.policySteps = policyResult.steps;
    }
    setRlResult(result);
    setAlgorithmResults(p => ({ ...p, rl: { ...result, success: true, time: '—' } }));
    setIsTrainingRL(false);
  };

  // ── Run All Algorithms ─────────────────────────────────────────────────────
  const runAllAlgorithms = async () => {
    await runAStar();   await sleep(300);
    await runGreedy();  await sleep(300);
    await runMST();     await sleep(300);
    await runBFS();
    if (flags.ENABLE_TWO_OPT) { await sleep(300); await runTwoOpt(); }
    if (flags.ENABLE_ACO)     { await sleep(300); await runACO();    }
  };

  // ── Clear ──────────────────────────────────────────────────────────────────
  const clearPaths = () => {
    gridRef.current?.clearPaths();
    setAlgorithmResults({ astar: null, greedy: null, mst: null, bfs: null, twoopt: null, aco: null, rl: null });
  };
  const clearAll = () => {
    gridRef.current?.clearAll();
    setAlgorithmResults({ astar: null, greedy: null, mst: null, bfs: null, twoopt: null, aco: null, rl: null });
    setCurrentMode(null);
    setAgentMetrics(null);
    setHeatmapData(null);
    setRlResult(null);
    demandPredictorRef.current = null;
  };
  const randomSetup = () => gridRef.current?.randomSetup();

  // ── Simulation Engine ──────────────────────────────────────────────────────
  const createAgents = useCallback(() => {
    const gridData = getGridData();
    if (!gridData?.restaurant) return [];

    // Determine best available path result
    const bestResult = algorithmResults.twoopt || algorithmResults.greedy;
    const astarResult = algorithmResults.astar;
    const bfsResult = algorithmResults.bfs;

    const newAgents = [];
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b'];
    const vehicle = VEHICLE_TYPES[vehicleType] || VEHICLE_TYPES.car;

    if (bestResult?.route?.length > 0 && bestResult?.success) {
      newAgents.push({
        id: algorithmResults.twoopt ? 'twoopt' : 'greedy',
        name: algorithmResults.twoopt ? '2-opt Agent' : 'Greedy Agent',
        vehicleType, vehicle, color: colors[0],
        currentPosition: { ...gridData.restaurant },
        path: [...bestResult.route], pathIndex: 0, status: 'ready',
        deliveriesCompleted: 0, distanceTraveled: 0,
        fuelRemaining: vehicle.fuelCapacity, fuelUsed: 0,
        assignedTasks: gridData.deliveryPoints, timeSteps: 0
      });
    }
    if (astarResult?.path?.length > 0 && astarResult?.success) {
      newAgents.push({
        id: 'astar', name: 'A* Agent', vehicleType, vehicle,
        color: colors[1], currentPosition: { ...gridData.restaurant },
        path: [...astarResult.path], pathIndex: 0, status: 'ready',
        deliveriesCompleted: 0, distanceTraveled: 0,
        fuelRemaining: vehicle.fuelCapacity, fuelUsed: 0,
        assignedTasks: gridData.deliveryPoints, timeSteps: 0
      });
    }
    if (bfsResult?.path?.length > 0 && bfsResult?.success) {
      newAgents.push({
        id: 'bfs', name: 'BFS Agent', vehicleType, vehicle,
        color: colors[2], currentPosition: { ...gridData.restaurant },
        path: [...bfsResult.path], pathIndex: 0, status: 'ready',
        deliveriesCompleted: 0, distanceTraveled: 0,
        fuelRemaining: vehicle.fuelCapacity, fuelUsed: 0,
        assignedTasks: gridData.deliveryPoints, timeSteps: 0
      });
    }
    return newAgents;
  }, [algorithmResults, vehicleType]);

  const moveAgents = useCallback(() => {
    let allCompleted = true;
    setAgents(prevAgents => {
      const newAgents = prevAgents.map(agent => {
        if (agent.status === 'completed') return agent;
        if (agent.pathIndex < (agent.path?.length || 0) - 1) {
          allCompleted = false;
          const nextIndex = agent.pathIndex + 1;
          const nextPos = agent.path[nextIndex];
          const vehicle = agent.vehicle || VEHICLE_TYPES.car;
          const fuelCost = vehicle.fuelPerStep;
          const isDelivery = nextPos.type === 'delivery';
          return {
            ...agent,
            currentPosition: { ...nextPos },
            pathIndex: nextIndex,
            status: nextIndex >= (agent.path?.length || 0) - 1 ? 'completed' : 'moving',
            distanceTraveled: agent.distanceTraveled + 1,
            fuelRemaining: Math.max(0, agent.fuelRemaining - fuelCost),
            fuelUsed: agent.fuelUsed + fuelCost,
            deliveriesCompleted: isDelivery ? agent.deliveriesCompleted + 1 : agent.deliveriesCompleted,
            timeSteps: agent.timeSteps + 1
          };
        } else {
          return { ...agent, status: 'completed' };
        }
      });

      if (gridRef.current) gridRef.current.updateAgentPositions(newAgents);

      // Update demand predictor on deliveries
      if (demandPredictorRef.current) {
        newAgents.forEach(a => {
          if (a.currentPosition.type === 'delivery') {
            demandPredictorRef.current.record(a.currentPosition, simulation.currentStep);
          }
        });
        if (flags.ENABLE_DEMAND_HEATMAP) {
          setHeatmapData(demandPredictorRef.current.getHeatmap());
        }
      }

      // Aggregate metrics
      const metrics = {
        totalDeliveries: newAgents.reduce((s, a) => s + a.deliveriesCompleted, 0),
        totalDistance:   newAgents.reduce((s, a) => s + a.distanceTraveled, 0),
        totalFuel:       parseFloat(newAgents.reduce((s, a) => s + (a.fuelUsed || 0), 0).toFixed(2)),
        avgDeliveryTime: newAgents.length ? newAgents.reduce((s, a) => s + a.timeSteps, 0) / newAgents.length : 0,
        agentUtilization: newAgents.length ? parseFloat(((newAgents.filter(a => a.status !== 'completed').length + 1) / newAgents.length * 100).toFixed(1)) : 0,
        efficiencyScore:  newAgents.reduce((s, a) => s + a.distanceTraveled, 0) > 0
          ? parseFloat((newAgents.reduce((s, a) => s + a.deliveriesCompleted, 0) / (newAgents.reduce((s, a) => s + a.distanceTraveled, 0) * 0.1) * 100).toFixed(1))
          : 0
      };
      setAgentMetrics(metrics);

      if (allCompleted && simulationStartTime.current) {
        setTimeout(() => {
          const results = {
            timeElapsed: Date.now() - simulationStartTime.current,
            deliveriesCompleted: newAgents.reduce((s, a) => s + a.deliveriesCompleted, 0),
            agentsUsed: newAgents.length,
            totalDistance: newAgents.reduce((s, a) => s + a.distanceTraveled, 0)
          };
          setSimulationResults(results);
          setShowCompleteModal(true);
          if (simulationInterval.current) { clearInterval(simulationInterval.current); simulationInterval.current = null; }
          setSimulation(p => ({ ...p, isRunning: false, isPaused: false }));

          // Auto-save if store enabled
          if (flags.ENABLE_SAVE_REPLAY) {
            const gridData = getGridData();
            saveRun({ gridSize, gridSnapshot: gridData?.grid, agents: newAgents, metrics, algorithmResults, steps: [] });
          }
        }, 100);
      }
      return newAgents;
    });
    setSimulation(p => ({ ...p, currentStep: p.currentStep + 1 }));
  }, [flags, gridSize, algorithmResults, saveRun]);

  const startSimulation = useCallback(() => {
    const newAgents = createAgents();
    if (newAgents.length === 0) {
      alert('No agents: place restaurant + delivery points, then run an algorithm first.'); return;
    }
    const totalSteps = Math.max(...newAgents.map(a => a.path?.length || 0));
    if (totalSteps === 0) { alert('No valid paths found!'); return; }

    const gridData = getGridData();
    if (flags.ENABLE_DEMAND_HEATMAP && gridData) {
      demandPredictorRef.current = new DemandPredictor(gridSize);
    }

    setAgents(newAgents);
    setSimulation(p => ({ ...p, isRunning: true, isPaused: false, currentStep: 0, totalSteps, timeElapsed: 0, deliveriesCompleted: 0 }));
    simulationStartTime.current = Date.now();
    simulationInterval.current = setInterval(moveAgents, simulation.speed);
  }, [createAgents, simulation.speed, moveAgents, flags, gridSize]);

  const pauseSimulation = useCallback(() => {
    if (simulationInterval.current) { clearInterval(simulationInterval.current); simulationInterval.current = null; }
    setSimulation(p => ({ ...p, isRunning: false, isPaused: true }));
  }, []);

  const resumeSimulation = useCallback(() => {
    if (!simulation.isPaused) return;
    setSimulation(p => ({ ...p, isRunning: true, isPaused: false }));
    simulationInterval.current = setInterval(moveAgents, simulation.speed);
  }, [simulation.isPaused, simulation.speed, moveAgents]);

  const stopSimulation = useCallback((isManualStop = true) => {
    if (simulationInterval.current) { clearInterval(simulationInterval.current); simulationInterval.current = null; }
    if (isManualStop) {
      setSimulation({ isRunning: false, isPaused: false, isStepMode: false, speed: simulation.speed, currentStep: 0, totalSteps: 0, timeElapsed: 0, deliveriesCompleted: 0, startTime: null });
      setAgents([]);
      setAgentMetrics(null);
      simulationStartTime.current = null;
      gridRef.current?.clearAgentPositions();
    } else {
      setSimulation(p => ({ ...p, isRunning: false, isPaused: false }));
    }
  }, [simulation.speed]);

  const stepForward = useCallback(() => { if (simulation.isStepMode) moveAgents(); }, [simulation.isStepMode, moveAgents]);
  const toggleStepMode = useCallback(() => {
    setSimulation(p => ({ ...p, isStepMode: !p.isStepMode, isRunning: false, isPaused: false }));
    if (simulationInterval.current) { clearInterval(simulationInterval.current); simulationInterval.current = null; }
  }, []);
  const changeSpeed = useCallback((newSpeed) => {
    setSimulation(p => ({ ...p, speed: newSpeed }));
    if (simulation.isRunning && simulationInterval.current) {
      clearInterval(simulationInterval.current);
      simulationInterval.current = setInterval(moveAgents, newSpeed);
    }
  }, [simulation.isRunning, moveAgents]);

  const handleSimulationStart = useCallback(() => {
    simulation.isPaused ? resumeSimulation() : startSimulation();
  }, [simulation.isPaused, resumeSimulation, startSimulation]);

  const handleModalClose = useCallback(() => {
    setShowCompleteModal(false); setSimulationResults(null);
    stopSimulation(true);
  }, [stopSimulation]);

  // ── Time elapsed update ────────────────────────────────────────────────────
  useEffect(() => {
    if (simulation.isRunning) {
      const id = setInterval(() => {
        if (simulationStartTime.current)
          setSimulation(p => ({ ...p, timeElapsed: Date.now() - simulationStartTime.current }));
      }, 100);
      return () => clearInterval(id);
    }
  }, [simulation.isRunning]);

  useEffect(() => () => { if (simulationInterval.current) clearInterval(simulationInterval.current); }, []);

  // ── Scenario Runner ────────────────────────────────────────────────────────
  const handleRunScenario = async (scenarioConfig) => {
    gridRef.current?.randomSetup();
    await sleep(200);
    await runAllAlgorithms();
    await sleep(100);

    const gridData = getGridData();
    if (!gridData) return;

    const result = {
      name: scenarioConfig.scenarioName,
      numAgents: scenarioConfig.numAgents,
      vehicleType: scenarioConfig.vehicleType,
      algorithm: scenarioConfig.algorithm,
      totalDistance: algorithmResults.twoopt?.totalDistance ?? algorithmResults.greedy?.totalDistance ?? 0,
      totalFuel: 0,
      timestamp: new Date().toISOString()
    };
    setScenarioResults(p => [...p, result]);
  };

  // ── PDF Export ─────────────────────────────────────────────────────────────
  const handleExportPDF = () => {
    if (!flags.ENABLE_PDF_EXPORT) return;
    exportPDFReport({
      metrics: agentMetrics,
      algorithmResults,
      agents,
      gridSize,
      timestamp: new Date().toISOString()
    });
  };

  // ── JSON Export ────────────────────────────────────────────────────────────
  const handleExportJSON = () => {
    exportJSON({ algorithmResults, agents, agentMetrics, gridSize, simulation }, 'simulation');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950 flex flex-col">
      <Header />

      <div className="flex-1 overflow-hidden">
        <div className="container mx-auto px-4 py-4 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">

            {/* ── LEFT PANEL ──────────────────────────────────────── */}
            <div className="lg:col-span-3 h-full flex flex-col">
              <div className="flex-1 overflow-y-auto scrollbar-thin space-y-4">

                {/* Simulation Controller */}
                <SimulationController
                  simulation={simulation} agents={agents}
                  onStart={handleSimulationStart} onPause={pauseSimulation}
                  onReset={stopSimulation} onStep={stepForward}
                  onSpeedChange={changeSpeed} onToggleStepMode={toggleStepMode}
                />

                {/* Control Panel */}
                <ControlPanel
                  currentMode={currentMode} setCurrentMode={setCurrentMode}
                  gridSize={gridSize} setGridSize={setGridSize}
                  isSimulating={isSimulating}
                  runAStar={runAStar} runGreedy={runGreedy}
                  runMST={runMST} runBFS={runBFS}
                  runAllAlgorithms={runAllAlgorithms}
                  clearPaths={clearPaths} clearAll={clearAll} randomSetup={randomSetup}
                />

                {/* New Algorithm Buttons */}
                <div className="bg-slate-800/60 backdrop-blur border border-slate-700 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-bold text-gray-100 mb-3 flex items-center gap-2">
                    <span className="text-violet-400">⚡</span> Advanced Algorithms
                  </h3>

                  {flags.ENABLE_TWO_OPT && (
                    <button
                      onClick={runTwoOpt} disabled={isSimulating}
                      className="w-full py-2 bg-violet-600/80 hover:bg-violet-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      🔀 Run 2-opt TSP
                      {algorithmResults.twoopt?.improvement && (
                        <span className="text-violet-200">↓{algorithmResults.twoopt.improvement.toFixed(1)}%</span>
                      )}
                    </button>
                  )}

                  {flags.ENABLE_ACO && (
                    <button
                      onClick={runACO} disabled={isSimulating}
                      className="w-full py-2 bg-teal-600/80 hover:bg-teal-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all"
                    >
                      🐜 Run ACO
                    </button>
                  )}

                  {flags.ENABLE_RL_AGENT && (
                    <button
                      onClick={trainRLAgent} disabled={isTrainingRL || isSimulating}
                      className="w-full py-2 bg-red-600/80 hover:bg-red-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      {isTrainingRL ? <><span className="animate-spin">⚙️</span> Training...</> : '🤖 Train RL Agent'}
                    </button>
                  )}

                  {/* Vehicle Type Selector */}
                  {flags.ENABLE_VEHICLE_TYPES && (
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Vehicle Type</label>
                      <div className="grid grid-cols-3 gap-1">
                        {Object.values(VEHICLE_TYPES).map(v => (
                          <button
                            key={v.id}
                            onClick={() => setVehicleType(v.id)}
                            className={`text-xs py-1 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                              vehicleType === v.id ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-400 hover:bg-slate-600'
                            }`}
                          >
                            <span>{v.icon}</span><span>{v.id}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Export Buttons */}
                  <div className="grid grid-cols-2 gap-1 pt-1">
                    {flags.ENABLE_PDF_EXPORT && (
                      <button onClick={handleExportPDF} className="py-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-gray-300 rounded-lg transition-colors">
                        📄 PDF Report
                      </button>
                    )}
                    <button onClick={handleExportJSON} className="py-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-gray-300 rounded-lg transition-colors">
                      💾 Export JSON
                    </button>
                  </div>
                </div>

                {/* Scenario Panel */}
                <ScenarioPanel
                  onRunScenario={handleRunScenario}
                  scenarioResults={scenarioResults}
                  flags={flags}
                />

              </div>
            </div>

            {/* ── CENTER — GRID ──────────────────────────────────── */}
            <div className="lg:col-span-6 h-full">
              <GridCanvas
                ref={gridRef}
                gridSize={gridSize} currentMode={currentMode}
                isSimulating={isSimulating} agents={agents}
                simulation={simulation}
              />
            </div>

            {/* ── RIGHT PANEL — ANALYTICS ─────────────────────────── */}
            <div className="lg:col-span-3 h-full flex flex-col">
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                <AnalyticsDashboard
                  algorithmResults={algorithmResults}
                  isSimulating={isSimulating}
                  simulation={simulation}
                  agents={agents}
                  agentMetrics={agentMetrics}
                  rlResult={rlResult}
                  flags={flags}
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      <SimulationCompleteModal
        isVisible={showCompleteModal}
        onClose={handleModalClose}
        results={simulationResults}
      />
    </div>
  );
}

const WrappedApp = () => (
  <ErrorBoundary><App /></ErrorBoundary>
);
export default WrappedApp;
