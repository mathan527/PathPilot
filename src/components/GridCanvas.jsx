import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Map as MapIcon, Home, Package, AlertCircle, Navigation, Truck, Car } from 'lucide-react';
import AStarAlgorithm from '../algorithms/AStar';

const GridCanvas = forwardRef(({ gridSize, currentMode, isSimulating, agents = [], simulation = {} }, ref) => {
  const [grid, setGrid] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [deliveryPoints, setDeliveryPoints] = useState([]);
  const [statusMessage, setStatusMessage] = useState('Click on cells to place elements');
  const [animationSpeed, setAnimationSpeed] = useState(50);
  const [agentPositions, setAgentPositions] = useState(new Map()); // Track agent positions

  // Initialize grid when size changes
  useEffect(() => {
    initializeGrid();
  }, [gridSize]);

  // Update status message based on simulation state
  useEffect(() => {
    if (simulation.isRunning && agents.length > 0) {
      const activeAgents = agents.filter(a => a.status !== 'completed').length;
      const completedAgents = agents.filter(a => a.status === 'completed').length;

      if (activeAgents > 0) {
        setStatusMessage(`🎮 ${activeAgents} agents moving, ${completedAgents} completed`);
      } else {
        setStatusMessage(`🏁 Simulation complete! All ${completedAgents} agents finished.`);
      }
    } else if (simulation.isPaused) {
      setStatusMessage('⏸️ Simulation paused - Click resume to continue');
    } else if (agentPositions.size > 0) {
      setStatusMessage(`${agentPositions.size} agents ready to move`);
    }
  }, [simulation.isRunning, simulation.isPaused, agents, agentPositions.size]);

  const initializeGrid = () => {
    const newGrid = [];
    for (let row = 0; row < gridSize; row++) {
      newGrid[row] = [];
      for (let col = 0; col < gridSize; col++) {
        newGrid[row][col] = {
          row,
          col,
          type: 'empty',
          weight: 1,
          isPriority: false,
          isExplored: false,
          isPath: false
        };
      }
    }
    setGrid(newGrid);
    setRestaurant(null);
    setDeliveryPoints([]);
    setStatusMessage('Grid initialized! Select a mode and click cells to place elements.');
  };

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    getGridData: () => ({
      grid,
      restaurant,
      deliveryPoints
    }),
    clearPaths: () => {
      const newGrid = grid.map(row =>
        row.map(cell => ({
          ...cell,
          isExplored: false,
          isPath: false
        }))
      );
      setGrid(newGrid);
      setStatusMessage('Paths cleared');
    },
    clearAll: initializeGrid,

    // 🎮 SIMULATION METHODS
    updateAgentPositions: (newAgents) => {
      const positionsMap = new Map();
      newAgents.forEach(agent => {
        if (agent.currentPosition) {
          positionsMap.set(`${agent.currentPosition.row}-${agent.currentPosition.col}`, agent);
        }
      });
      setAgentPositions(positionsMap);
      setStatusMessage(`${newAgents.length} agents moving...`);
    },

    clearAgentPositions: () => {
      setAgentPositions(new Map());
      setStatusMessage('Simulation cleared');
    },
    randomSetup: () => {
      // Clear first
      initializeGrid();

      // Wait for state to update
      setTimeout(() => {
        const newGrid = [];
        for (let row = 0; row < gridSize; row++) {
          newGrid[row] = [];
          for (let col = 0; col < gridSize; col++) {
            newGrid[row][col] = {
              row,
              col,
              type: 'empty',
              weight: 1,
              isPriority: false,
              isExplored: false,
              isPath: false
            };
          }
        }

        // Add restaurant
        const restRow = Math.floor(Math.random() * gridSize);
        const restCol = Math.floor(Math.random() * gridSize);
        newGrid[restRow][restCol].type = 'restaurant';
        setRestaurant(newGrid[restRow][restCol]);

        // Add 5-8 delivery points
        const newDeliveries = [];
        const numDeliveries = 5 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numDeliveries; i++) {
          let row, col;
          do {
            row = Math.floor(Math.random() * gridSize);
            col = Math.floor(Math.random() * gridSize);
          } while (newGrid[row][col].type !== 'empty');

          newGrid[row][col].type = 'delivery';
          newDeliveries.push(newGrid[row][col]);
        }
        setDeliveryPoints(newDeliveries);

        // Add 10-20 obstacles
        const numObstacles = 10 + Math.floor(Math.random() * 11);
        for (let i = 0; i < numObstacles; i++) {
          let row, col;
          do {
            row = Math.floor(Math.random() * gridSize);
            col = Math.floor(Math.random() * gridSize);
          } while (newGrid[row][col].type !== 'empty');

          newGrid[row][col].type = 'obstacle';
        }

        // Add 5-10 traffic zones
        const numTraffic = 5 + Math.floor(Math.random() * 6);
        for (let i = 0; i < numTraffic; i++) {
          let row, col;
          do {
            row = Math.floor(Math.random() * gridSize);
            col = Math.floor(Math.random() * gridSize);
          } while (newGrid[row][col].type !== 'empty');

          newGrid[row][col].type = 'traffic';
          newGrid[row][col].weight = 3;
        }

        setGrid(newGrid);
        setStatusMessage('Random setup created! Ready to run algorithms.');
      }, 100);
    },
    animateExploration: async (explored) => {
      for (const cell of explored) {
        if (cell.type === 'empty' || cell.type === 'traffic') {
          setGrid(prev => {
            const newGrid = [...prev];
            newGrid[cell.row][cell.col] = {
              ...newGrid[cell.row][cell.col],
              isExplored: true
            };
            return newGrid;
          });
          await sleep(animationSpeed);
        }
      }
    },
    animatePath: async (path) => {
      for (const cell of path) {
        if (cell.type === 'empty' || cell.type === 'traffic') {
          setGrid(prev => {
            const newGrid = [...prev];
            newGrid[cell.row][cell.col] = {
              ...newGrid[cell.row][cell.col],
              isPath: true
            };
            return newGrid;
          });
          await sleep(animationSpeed * 2);
        }
      }
    },
    animateRoute: async (route) => {
      const astar = new AStarAlgorithm(grid);
      for (let i = 0; i < route.length - 1; i++) {
        const from = route[i];
        const to = route[i + 1];
        const pathResult = astar.findPath(from, to);

        for (const cell of pathResult.path) {
          if (cell.type === 'empty' || cell.type === 'traffic') {
            setGrid(prev => {
              const newGrid = [...prev];
              newGrid[cell.row][cell.col] = {
                ...newGrid[cell.row][cell.col],
                isPath: true
              };
              return newGrid;
            });
            await sleep(animationSpeed);
          }
        }
      }
    },
    animateMSTEdges: async (edges) => {
      const astar = new AStarAlgorithm(grid);
      for (const edge of edges) {
        const pathResult = astar.findPath(edge.from, edge.to);

        for (const cell of pathResult.path) {
          if (cell.type === 'empty' || cell.type === 'traffic') {
            setGrid(prev => {
              const newGrid = [...prev];
              newGrid[cell.row][cell.col] = {
                ...newGrid[cell.row][cell.col],
                isPath: true
              };
              return newGrid;
            });
            await sleep(animationSpeed);
          }
        }
        await sleep(animationSpeed * 2);
      }
    }
  }));

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const handleCellClick = (cell) => {
    if (isSimulating) {
      setStatusMessage('Cannot edit while simulation is running');
      return;
    }

    if (!currentMode) {
      setStatusMessage('Please select a mode first (Restaurant, Delivery, Obstacle, or Traffic)');
      return;
    }

    const newGrid = [...grid];
    const currentCell = newGrid[cell.row][cell.col];

    switch (currentMode) {
      case 'restaurant':
        // Remove previous restaurant
        if (restaurant) {
          newGrid[restaurant.row][restaurant.col].type = 'empty';
        }
        // Can't place on occupied cell
        if (currentCell.type !== 'empty' && currentCell.type !== 'traffic') {
          setStatusMessage('Cannot place restaurant on occupied cell');
          return;
        }
        currentCell.type = 'restaurant';
        setRestaurant(cell);
        setStatusMessage(`Restaurant placed at (${cell.row}, ${cell.col})`);
        break;

      case 'delivery':
        if (currentCell.type !== 'empty' && currentCell.type !== 'traffic') {
          setStatusMessage('Cannot place delivery point on occupied cell');
          return;
        }
        currentCell.type = 'delivery';
        const newDeliveryPoints = [...deliveryPoints, cell];
        setDeliveryPoints(newDeliveryPoints);
        setStatusMessage(`Delivery point ${newDeliveryPoints.length} added at (${cell.row}, ${cell.col})`);
        break;

      case 'obstacle':
        if (currentCell.type === 'restaurant' || currentCell.type === 'delivery') {
          setStatusMessage('Cannot place obstacle on restaurant or delivery point');
          return;
        }
        if (currentCell.type === 'obstacle') {
          currentCell.type = 'empty';
          setStatusMessage('Obstacle removed');
        } else {
          currentCell.type = 'obstacle';
          setStatusMessage(`Obstacle added at (${cell.row}, ${cell.col})`);
        }
        break;

      case 'traffic':
        if (currentCell.type === 'restaurant' || currentCell.type === 'delivery' || currentCell.type === 'obstacle') {
          setStatusMessage('Cannot add traffic to occupied cell');
          return;
        }
        if (currentCell.weight > 1) {
          currentCell.weight = 1;
          if (currentCell.type === 'traffic') {
            currentCell.type = 'empty';
          }
          setStatusMessage('Traffic removed');
        } else {
          currentCell.weight = 3;
          currentCell.type = 'traffic';
          setStatusMessage(`High traffic zone added at (${cell.row}, ${cell.col})`);
        }
        break;

      default:
        break;
    }

    setGrid(newGrid);
  };

  const getCellStyle = (cell) => {
    const baseStyle = "relative cursor-pointer transition-all duration-200 border border-slate-600 box-border";
    const cellKey = `${cell.row}-${cell.col}`;
    const hasAgent = agentPositions.has(cellKey);
    const agent = agentPositions.get(cellKey);

    // Agent glow effect
    const agentGlow = hasAgent ? `shadow-[0_0_20px_${agent.color}80] ring-2 ring-opacity-60` : '';
    const agentStyle = hasAgent ? `ring-[${agent.color}]` : '';

    // Priority: Agent > Path > Explored > Type
    if (hasAgent) {
      return `${baseStyle} ${agentGlow} ${agentStyle} bg-gradient-to-br from-slate-700 to-slate-800 transform scale-105 z-20 brightness-125 animate-pulse`;
    }

    if (cell.isPath && (cell.type === 'empty' || cell.type === 'traffic')) {
      return `${baseStyle} bg-emerald-400 border-emerald-300 hover:bg-emerald-500 animate-pulse shadow-lg shadow-emerald-400/50`;
    }

    if (cell.isExplored && (cell.type === 'empty' || cell.type === 'traffic')) {
      return `${baseStyle} bg-violet-500/70 border-violet-400/60 hover:bg-violet-500/90 shadow-md`;
    }

    switch (cell.type) {
      case 'restaurant':
        return `${baseStyle} bg-rose-600 border-rose-400 hover:bg-rose-700 shadow-lg shadow-rose-500/50`;
      case 'delivery':
        return `${baseStyle} bg-sky-500 border-sky-300 hover:bg-sky-600 shadow-lg shadow-sky-500/50`;
      case 'obstacle':
        return `${baseStyle} bg-neutral-800 border-neutral-600 hover:bg-neutral-700 shadow-md`;
      case 'traffic':
        return `${baseStyle} bg-amber-500 border-amber-300 hover:bg-amber-600 shadow-md`;
      default:
        return `${baseStyle} bg-slate-800 border-slate-700 hover:bg-slate-700`;
    }
  };

  const getCellIcon = (cell) => {
    // Icon sizes that fit properly in the fixed cell dimensions
    const iconSize = gridSize <= 20 ? 'w-4 h-4' : gridSize <= 25 ? 'w-3 h-3' : 'w-2 h-2';

    switch (cell.type) {
      case 'restaurant':
        return <Home className={`${iconSize} text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-md`} strokeWidth={1.5} />;
      case 'delivery':
        return <Package className={`${iconSize} text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-md`} strokeWidth={1.5} />;
      case 'obstacle':
        return <AlertCircle className={`${iconSize} text-neutral-200 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-sm opacity-90`} strokeWidth={1.2} />;
      case 'traffic':
        return <Navigation className={`${iconSize} text-amber-100 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 drop-shadow-sm`} strokeWidth={1.2} />;
      default:
        return null;
    }
  };

  // 🚗 Agent RENDERING
  const getAgentIcon = (cell) => {
    const cellKey = `${cell.row}-${cell.col}`;
    const agent = agentPositions.get(cellKey);

    if (!agent) return null;

    const iconSize = gridSize <= 20 ? 'w-5 h-5' : gridSize <= 25 ? 'w-4 h-4' : 'w-3 h-3';
    const AgentIcon = agent.id === 'greedy' ? Truck : Car; // Different icons for different agents

    return (
      <div
        className="absolute inset-0 flex items-center justify-center z-30 animate-bounce"
        style={{
          filter: `drop-shadow(0 0 8px ${agent.color})`
        }}
      >
        <AgentIcon
          className={`${iconSize} text-white transform transition-all duration-300`}
          style={{
            color: agent.color,
            filter: 'brightness(1.2) contrast(1.1)'
          }}
          strokeWidth={2}
        />

        {/* Agent trail effect */}
        <div
          className="absolute inset-0 rounded-full opacity-30 animate-ping"
          style={{
            backgroundColor: agent.color,
            zIndex: -1
          }}
        />
      </div>
    );
  };

  return (
    <div className="panel min-h-[600px] flex flex-col">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <MapIcon className="w-5 h-5 text-primary-400" />
          <h2 className="text-lg font-bold text-gray-100">
            {simulation.isRunning ? '🎮 Live Simulation' : 'Delivery Map'} - {gridSize}×{gridSize}
          </h2>
        </div>

        {/* Enhanced Status Badge */}
        <div className={`badge ${
          simulation.isRunning
            ? 'badge-success animate-pulse'
            : isSimulating
              ? 'badge-warning'
              : 'badge-info'
        }`}>
          {simulation.isRunning
            ? `🚗 Step ${simulation.currentStep}/${simulation.totalSteps}`
            : isSimulating
              ? 'Algorithm Running...'
              : 'Ready'
          }
        </div>
      </div>

      {/* Current Mode Indicator */}
      {currentMode && (
        <div className="mb-4 p-3 bg-primary-500/10 border border-primary-500/30 rounded-lg animate-pulse">
          <p className="text-sm text-primary-300 text-center font-semibold">
            Active Mode: <span className="text-primary-400 uppercase">{currentMode}</span> - Click on grid to place
          </p>
        </div>
      )}

      {/* Grid Container */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-xl border-2 border-slate-600 p-6 overflow-auto shadow-inner">
        <div className="inline-block">
          <div
            className="grid bg-black p-2 rounded-xl shadow-2xl border-2 border-slate-600"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
              gridAutoRows: `${gridSize <= 20 ? '32px' : gridSize <= 25 ? '28px' : '24px'}`,
              gap: '1px',
              width: 'fit-content'
            }}
          >
            {grid.flat().map((cell, index) => (
              <div
                key={`${cell.row}-${cell.col}`}
                className={getCellStyle(cell)}
                onClick={() => handleCellClick(cell)}
                title={`(${cell.row}, ${cell.col}) - ${cell.type}`}
                style={{
                  width: gridSize <= 20 ? '32px' : gridSize <= 25 ? '28px' : '24px',
                  height: gridSize <= 20 ? '32px' : gridSize <= 25 ? '28px' : '24px',
                }}
              >
                {/* Base cell icon */}
                {getCellIcon(cell)}

                {/* Priority indicator */}
                {cell.isPriority && (
                  <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse z-10"></div>
                )}

                {/* 🚗 Agent rendering */}
                {getAgentIcon(cell)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="mt-4 grid grid-cols-4 gap-3">
        <div className="bg-dark-800 rounded-lg p-3 border border-dark-700">
          <p className="text-xs text-gray-400">Restaurant</p>
          <p className="text-lg font-bold text-red-400">{restaurant ? 1 : 0}</p>
        </div>
        <div className="bg-dark-800 rounded-lg p-3 border border-dark-700">
          <p className="text-xs text-gray-400">Deliveries</p>
          <p className="text-lg font-bold text-cyan-400">{deliveryPoints.length}</p>
        </div>
        <div className="bg-dark-800 rounded-lg p-3 border border-dark-700">
          <p className="text-xs text-gray-400">Obstacles</p>
          <p className="text-lg font-bold text-gray-400">
            {grid.flat().filter(cell => cell.type === 'obstacle').length}
          </p>
        </div>
        <div className="bg-dark-800 rounded-lg p-3 border border-dark-700">
          <p className="text-xs text-gray-400">Traffic Zones</p>
          <p className="text-lg font-bold text-yellow-400">
            {grid.flat().filter(cell => cell.weight > 1).length}
          </p>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-4 bg-dark-800 rounded-lg p-4 border border-dark-700">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Status:</span>
          <span className="text-sm font-semibold text-primary-400">
            {statusMessage}
          </span>
        </div>
      </div>

    </div>
  );
});

GridCanvas.displayName = 'GridCanvas';

export default GridCanvas;
