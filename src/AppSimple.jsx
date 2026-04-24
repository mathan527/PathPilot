import React, { useState, useRef } from 'react';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import GridCanvas from './components/GridCanvas';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AStarAlgorithm from './algorithms/AStar';
import GreedyAlgorithm from './algorithms/Greedy';
import MSTAlgorithm from './algorithms/MST';
import BFSAlgorithm from './algorithms/BFS';

function AppSimple() {
  const [gridSize, setGridSize] = useState(20);
  const [currentMode, setCurrentMode] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [algorithmResults, setAlgorithmResults] = useState({
    astar: null,
    greedy: null,
    mst: null,
    bfs: null
  });

  // Reference to access grid data from GridCanvas
  const gridRef = useRef(null);

  // Helper function to get grid data
  const getGridData = () => {
    if (gridRef.current) {
      return gridRef.current.getGridData();
    }
    return null;
  };

  // Simple algorithm functions for testing
  const runAStar = async () => {
    const gridData = getGridData();
    if (!gridData || !gridData.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!');
      return;
    }

    setIsSimulating(true);
    const startTime = performance.now();

    const astar = new AStarAlgorithm(gridData.grid);
    const target = gridData.deliveryPoints[0];
    const result = astar.findPath(gridData.restaurant, target);

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    setAlgorithmResults(prev => ({
      ...prev,
      astar: { ...result, time: timeTaken }
    }));

    setIsSimulating(false);
  };

  const runGreedy = async () => {
    const gridData = getGridData();
    if (!gridData || !gridData.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!');
      return;
    }

    setIsSimulating(true);
    const startTime = performance.now();

    const greedy = new GreedyAlgorithm(gridData.grid);
    const result = greedy.findDeliveryOrder(gridData.restaurant, gridData.deliveryPoints);

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    setAlgorithmResults(prev => ({
      ...prev,
      greedy: { ...result, time: timeTaken }
    }));

    setIsSimulating(false);
  };

  const runMST = async () => {
    const gridData = getGridData();
    if (!gridData || !gridData.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!');
      return;
    }

    setIsSimulating(true);
    const startTime = performance.now();

    const mst = new MSTAlgorithm(gridData.grid);
    const nodes = [gridData.restaurant, ...gridData.deliveryPoints];
    const result = mst.buildMST(nodes);

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    setAlgorithmResults(prev => ({
      ...prev,
      mst: { ...result, time: timeTaken }
    }));

    setIsSimulating(false);
  };

  const runBFS = async () => {
    const gridData = getGridData();
    if (!gridData || !gridData.restaurant || gridData.deliveryPoints.length === 0) {
      alert('Please add a restaurant and at least one delivery point!');
      return;
    }

    setIsSimulating(true);
    const startTime = performance.now();

    const bfs = new BFSAlgorithm(gridData.grid);
    const target = gridData.deliveryPoints[0];
    const result = bfs.findPath(gridData.restaurant, target);

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    setAlgorithmResults(prev => ({
      ...prev,
      bfs: { ...result, time: timeTaken }
    }));

    setIsSimulating(false);
  };

  const runAllAlgorithms = async () => {
    await runAStar();
    await runGreedy();
    await runMST();
    await runBFS();
  };

  const clearPaths = () => {
    if (gridRef.current) {
      gridRef.current.clearPaths();
    }
    setAlgorithmResults({
      astar: null,
      greedy: null,
      mst: null,
      bfs: null
    });
  };

  const clearAll = () => {
    if (gridRef.current) {
      gridRef.current.clearAll();
    }
    setAlgorithmResults({
      astar: null,
      greedy: null,
      mst: null,
      bfs: null
    });
    setCurrentMode(null);
  };

  const randomSetup = () => {
    if (gridRef.current) {
      gridRef.current.randomSetup();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950 flex flex-col">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="container mx-auto px-4 py-6 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">

            {/* Left Panel */}
            <div className="lg:col-span-3 h-full flex flex-col">
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                <ControlPanel
                  currentMode={currentMode}
                  setCurrentMode={setCurrentMode}
                  gridSize={gridSize}
                  setGridSize={setGridSize}
                  isSimulating={isSimulating}
                  runAStar={runAStar}
                  runGreedy={runGreedy}
                  runMST={runMST}
                  runBFS={runBFS}
                  runAllAlgorithms={runAllAlgorithms}
                  clearPaths={clearPaths}
                  clearAll={clearAll}
                  randomSetup={randomSetup}
                />
              </div>
            </div>

            {/* Center */}
            <div className="lg:col-span-6 h-full">
              <GridCanvas
                ref={gridRef}
                gridSize={gridSize}
                currentMode={currentMode}
                isSimulating={isSimulating}
                agents={[]}
                simulation={{}}
              />
            </div>

            {/* Right Panel */}
            <div className="lg:col-span-3 h-full flex flex-col">
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                <AnalyticsDashboard
                  algorithmResults={algorithmResults}
                  isSimulating={isSimulating}
                  simulation={{}}
                  agents={[]}
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default AppSimple;