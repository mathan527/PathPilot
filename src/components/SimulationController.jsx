import React from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  SkipForward,
  Gauge,
  Users,
  Timer,
  Truck
} from 'lucide-react';

const SimulationController = ({
  simulation,
  onStart,
  onPause,
  onReset,
  onStep,
  onSpeedChange,
  onToggleStepMode,
  agents = []
}) => {
  const {
    isRunning,
    isPaused,
    isStepMode,
    speed,
    currentStep,
    totalSteps,
    timeElapsed,
    deliveriesCompleted
  } = simulation;

  const speedMsToPercent = (ms) => {
    // Convert 50ms-1000ms to 100%-0%
    return Math.round((1000 - ms) / 950 * 100);
  };

  const percentToSpeedMs = (percent) => {
    // Convert 100%-0% to 50ms-1000ms
    return Math.round(1000 - (percent * 950 / 100));
  };

  return (
    <div className="panel">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Truck className="w-5 h-5 text-primary-400" />
          <h2 className="text-lg font-bold text-gray-100">
            🎮 Simulation Controller
          </h2>
        </div>

        {/* Status Badge */}
        <div className={`badge ${
          isRunning
            ? 'badge-success animate-pulse'
            : isPaused
              ? 'badge-warning'
              : 'badge-info'
        }`}>
          {isRunning ? '🟢 Running' : isPaused ? '⏸️ Paused' : '⏹️ Stopped'}
        </div>
      </div>

      {/* Primary Controls */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {/* Start/Pause */}
        <button
          onClick={isRunning ? onPause : onStart}
          disabled={totalSteps === 0}
          className={`btn ${
            isRunning
              ? 'btn-warning hover:bg-yellow-600'
              : 'btn-success hover:bg-green-600'
          } flex items-center justify-center p-3 transition-all duration-200 transform hover:scale-105`}
          title={isRunning ? "Pause Simulation" : "Start Simulation"}
        >
          {isRunning ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5" />
          )}
        </button>

        {/* Stop/Reset */}
        <button
          onClick={onReset}
          className="btn btn-danger hover:bg-red-600 flex items-center justify-center p-3 transition-all duration-200 transform hover:scale-105"
          title="Reset Simulation"
        >
          <Square className="w-5 h-5" />
        </button>

        {/* Refresh */}
        <button
          onClick={onReset}
          className="btn btn-secondary hover:bg-slate-600 flex items-center justify-center p-3 transition-all duration-200 transform hover:scale-105"
          title="Restart Simulation"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Step Mode */}
        <button
          onClick={onStep}
          disabled={!isStepMode || isRunning}
          className={`btn ${
            isStepMode
              ? 'btn-primary hover:bg-blue-600'
              : 'btn-outline'
          } flex items-center justify-center p-3 transition-all duration-200 ${
            isStepMode && !isRunning ? 'transform hover:scale-105' : 'opacity-50'
          }`}
          title="Step Forward (Step Mode Only)"
        >
          <SkipForward className="w-5 h-5" />
        </button>

        {/* Step Mode Toggle */}
        <button
          onClick={onToggleStepMode}
          className={`btn ${
            isStepMode
              ? 'btn-accent bg-purple-600 hover:bg-purple-700'
              : 'btn-outline'
          } flex items-center justify-center p-3 transition-all duration-200 transform hover:scale-105`}
          title="Toggle Step Mode"
        >
          <Timer className={`w-5 h-5 ${isStepMode ? 'animate-pulse' : ''}`} />
        </button>
      </div>

      {/* Speed Control */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Gauge className="w-4 h-4 text-primary-400" />
            <span className="text-sm font-semibold text-gray-300">Simulation Speed</span>
          </div>
          <span className="text-xs text-gray-400 font-mono">
            {speed}ms / step
          </span>
        </div>

        <div className="relative">
          <input
            type="range"
            min="0"
            max="100"
            value={speedMsToPercent(speed)}
            onChange={(e) => onSpeedChange(percentToSpeedMs(parseInt(e.target.value)))}
            disabled={isStepMode}
            className={`w-full h-3 bg-dark-700 rounded-lg appearance-none cursor-pointer transition-opacity duration-200 ${
              isStepMode ? 'opacity-50' : 'hover:bg-dark-600'
            }`}
            style={{
              background: `linear-gradient(to right,
                #ef4444 0%,
                #f97316 25%,
                #eab308 50%,
                #22c55e 75%,
                #10b981 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Slow</span>
            <span>Medium</span>
            <span>Fast</span>
          </div>
        </div>
      </div>

      {/* Progress & Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Progress */}
        <div className="bg-dark-800/50 rounded-lg p-3 border border-dark-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-400">Progress</span>
            <span className="text-xs text-primary-400 font-mono">
              {currentStep}/{totalSteps}
            </span>
          </div>
          <div className="w-full bg-dark-700 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0}%`
              }}
            ></div>
          </div>
        </div>

        {/* Time Elapsed */}
        <div className="bg-dark-800/50 rounded-lg p-3 border border-dark-700">
          <p className="text-xs text-gray-400 mb-1">Time Elapsed</p>
          <p className="text-lg font-bold text-green-400 font-mono">
            {(timeElapsed / 1000).toFixed(1)}s
          </p>
        </div>
      </div>

      {/* Agents Status */}
      <div className="bg-dark-800/50 rounded-lg p-3 border border-dark-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-semibold text-gray-300">Active Agents</span>
          </div>
          <span className="text-xs text-gray-400">{agents.length} agents</span>
        </div>

        <div className="space-y-2">
          {agents.map((agent, index) => (
            <div key={agent.id} className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-3 h-3 rounded-full ${agent.color}`}
                  style={{ backgroundColor: agent.color }}
                ></div>
                <span className="text-gray-300">Agent {index + 1}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">
                  {agent.currentPosition ? `(${agent.currentPosition.row},${agent.currentPosition.col})` : 'Ready'}
                </span>
                <span className={`px-2 py-1 rounded-sm text-xs ${
                  agent.status === 'moving' ? 'bg-green-600 text-white' :
                  agent.status === 'completed' ? 'bg-blue-600 text-white' :
                  'bg-gray-600 text-gray-200'
                }`}>
                  {agent.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {deliveriesCompleted > 0 && (
          <div className="mt-3 pt-3 border-t border-dark-700">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-300">Deliveries Completed</span>
              <span className="text-sm font-bold text-cyan-400">{deliveriesCompleted}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulationController;