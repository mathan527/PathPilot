import React from 'react';
import {
  Home,
  Package,
  AlertCircle,
  Navigation,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Shuffle,
  Settings,
  Zap
} from 'lucide-react';

const ControlPanel = ({
  currentMode,
  setCurrentMode,
  gridSize,
  setGridSize,
  isSimulating,
  runAStar,
  runGreedy,
  runMST,
  runBFS,
  runAllAlgorithms,
  clearPaths,
  clearAll,
  randomSetup
}) => {

  const modes = [
    { id: 'restaurant', icon: Home, label: 'Restaurant', color: 'text-red-400' },
    { id: 'delivery', icon: Package, label: 'Delivery Point', color: 'text-cyan-400' },
    { id: 'obstacle', icon: AlertCircle, label: 'Obstacle', color: 'text-gray-400' },
    { id: 'traffic', icon: Navigation, label: 'Traffic Zone', color: 'text-yellow-400' }
  ];

  return (
    <div className="space-y-6">

      {/* Setup Section */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4 flex items-center">
          <Settings className="w-5 h-5 mr-2 text-primary-400" />
          Grid Setup
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Grid Size
            </label>
            <select
              value={gridSize}
              onChange={(e) => setGridSize(Number(e.target.value))}
              className="input w-full"
              disabled={isSimulating}
            >
              <option value={15}>15 × 15</option>
              <option value={20}>20 × 20</option>
              <option value={25}>25 × 25</option>
              <option value={30}>30 × 30</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add Elements Section */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4 flex items-center">
          <Zap className="w-5 h-5 mr-2 text-yellow-400" />
          Add Elements
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = currentMode === mode.id;

            return (
              <button
                key={mode.id}
                onClick={() => setCurrentMode(isActive ? null : mode.id)}
                disabled={isSimulating}
                className={`
                  relative p-4 rounded-lg font-semibold text-sm transition-all duration-200
                  ${isActive
                    ? 'bg-primary-600 text-white shadow-lg scale-105 glow-effect'
                    : 'bg-dark-800 text-gray-300 hover:bg-dark-700 hover:scale-105'
                  }
                  ${isSimulating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <Icon className={`w-5 h-5 mx-auto mb-2 ${isActive ? 'text-white' : mode.color}`} />
                <span className="block text-xs">{mode.label}</span>

                {isActive && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border-2 border-dark-900"></div>
                )}
              </button>
            );
          })}
        </div>

        {currentMode && (
          <div className="mt-4 p-3 bg-primary-500/10 border border-primary-500/30 rounded-lg">
            <p className="text-xs text-primary-300 text-center">
              <strong>Mode Active:</strong> Click on grid to place {currentMode}
            </p>
          </div>
        )}
      </div>

      {/* Algorithm Controls */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4">
          Run Algorithms
        </h2>

        <div className="space-y-3">
          <button
            onClick={runAStar}
            disabled={isSimulating}
            className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <Play className="w-4 h-4" />
            <span>Run A* Path</span>
          </button>

          <button
            onClick={runBFS}
            disabled={isSimulating}
            className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600">
            <Play className="w-4 h-4" />
            <span>Run BFS Path</span>
          </button>

          <button
            onClick={runGreedy}
            disabled={isSimulating}
            className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-700 hover:to-yellow-600">
            <Play className="w-4 h-4" />
            <span>Run Greedy Order</span>
          </button>

          <button
            onClick={runMST}
            disabled={isSimulating}
            className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600">
            <Play className="w-4 h-4" />
            <span>Run MST Network</span>
          </button>

          <button
            onClick={runAllAlgorithms}
            disabled={isSimulating}
            className="btn-primary w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed">
            <Zap className="w-4 h-4" />
            <span>Run All & Compare</span>
          </button>
        </div>
      </div>

      {/* Animation Controls */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4">
          Animation
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Speed: <span className="text-primary-400">50ms</span>
            </label>
            <input
              type="range"
              min="10"
              max="200"
              defaultValue="50"
              className="w-full h-2 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              Show Exploration
            </label>
            <div className="relative inline-block w-12 h-6">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-12 h-6 bg-dark-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Utilities */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4">
          Utilities
        </h2>

        <div className="space-y-3">
          <button
            onClick={clearPaths}
            disabled={isSimulating}
            className="btn-secondary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <RotateCcw className="w-4 h-4" />
            <span>Clear Paths</span>
          </button>

          <button
            onClick={randomSetup}
            disabled={isSimulating}
            className="btn-secondary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <Shuffle className="w-4 h-4" />
            <span>Random Setup</span>
          </button>

          <button
            onClick={clearAll}
            disabled={isSimulating}
            className="btn-danger w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="panel">
        <h2 className="text-lg font-bold text-gray-100 mb-4">
          Legend
        </h2>

        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-300">Restaurant</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-cyan-500 rounded"></div>
            <span className="text-sm text-gray-300">Delivery Point</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-gray-700 rounded"></div>
            <span className="text-sm text-gray-300">Obstacle</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-300">High Traffic</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-300">Path</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
            <span className="text-sm text-gray-300">Agent</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ControlPanel;
