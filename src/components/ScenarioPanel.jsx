/**
 * ScenarioPanel — Batch Scenario Configuration & Comparison
 * Allows users to configure and run multiple simulations with
 * different parameters and compare results side-by-side.
 */

import React, { useState } from 'react';
import { Settings, Play, BarChart3, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const PRESET_SCENARIOS = [
  { name: 'Rush Hour', numAgents: 4, trafficLevel: 'high',   orderFreq: 'high',   icon: '🔥' },
  { name: 'Normal',    numAgents: 2, trafficLevel: 'medium', orderFreq: 'medium', icon: '🌤️' },
  { name: 'Off-Peak',  numAgents: 1, trafficLevel: 'low',    orderFreq: 'low',    icon: '🌙' },
  { name: 'Surge',     numAgents: 6, trafficLevel: 'high',   orderFreq: 'high',   icon: '⚡' },
];

export default function ScenarioPanel({ onRunScenario, scenarioResults = [], flags = {} }) {
  const [expanded, setExpanded] = useState(false);
  const [config, setConfig] = useState({
    numAgents   : 2,
    trafficLevel: 'medium',
    orderFreq   : 'medium',
    vehicleType : 'car',
    algorithm   : 'astar',
    scenarioName: 'Custom Scenario'
  });
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    if (!onRunScenario) return;
    setIsRunning(true);
    try {
      await onRunScenario(config);
    } finally {
      setIsRunning(false);
    }
  };

  const applyPreset = (preset) => {
    setConfig(prev => ({
      ...prev,
      numAgents   : preset.numAgents,
      trafficLevel: preset.trafficLevel,
      orderFreq   : preset.orderFreq,
      scenarioName: preset.name
    }));
  };

  return (
    <div className="bg-slate-800/60 backdrop-blur border border-slate-700 rounded-xl overflow-hidden">
      {/* Header — toggle expand */}
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-700/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-violet-400" />
          <span className="text-sm font-bold text-gray-100">Scenario Simulator</span>
          {scenarioResults.length > 0 && (
            <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">
              {scenarioResults.length} runs
            </span>
          )}
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">

          {/* Preset Buttons */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Quick Presets</p>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_SCENARIOS.map(p => (
                <button
                  key={p.name}
                  onClick={() => applyPreset(p)}
                  className="text-xs py-1.5 px-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-gray-300 transition-colors text-left flex items-center gap-1"
                >
                  <span>{p.icon}</span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sliders & Selects */}
          <div className="space-y-3">
            {/* Num Agents */}
            <div>
              <label className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Agents</span>
                <span className="text-violet-400 font-bold">{config.numAgents}</span>
              </label>
              <input
                type="range" min={1} max={8} value={config.numAgents}
                onChange={e => setConfig(p => ({ ...p, numAgents: +e.target.value }))}
                className="w-full accent-violet-500 h-1.5"
              />
            </div>

            {/* Traffic Level */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Traffic Intensity</label>
              <div className="grid grid-cols-3 gap-1">
                {['low', 'medium', 'high'].map(level => (
                  <button
                    key={level}
                    onClick={() => setConfig(p => ({ ...p, trafficLevel: level }))}
                    className={`text-xs py-1 rounded-lg capitalize transition-colors ${
                      config.trafficLevel === level
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-700 text-gray-400 hover:bg-slate-600'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Type */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Vehicle Type</label>
              <div className="grid grid-cols-3 gap-1">
                {[{ id: 'bike', icon: '🚲' }, { id: 'car', icon: '🚗' }, { id: 'truck', icon: '🚚' }].map(v => (
                  <button
                    key={v.id}
                    onClick={() => setConfig(p => ({ ...p, vehicleType: v.id }))}
                    className={`text-xs py-1 rounded-lg capitalize transition-colors flex items-center justify-center gap-1 ${
                      config.vehicleType === v.id
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-700 text-gray-400 hover:bg-slate-600'
                    }`}
                  >
                    <span>{v.icon}</span>
                    <span>{v.id}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Algorithm */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Primary Algorithm</label>
              <select
                value={config.algorithm}
                onChange={e => setConfig(p => ({ ...p, algorithm: e.target.value }))}
                className="w-full bg-slate-700 border border-slate-600 text-gray-200 text-xs rounded-lg px-2 py-1.5"
              >
                <option value="astar">A* (Time-Aware)</option>
                <option value="greedy">Greedy Nearest</option>
                {flags.ENABLE_TWO_OPT && <option value="twoopt">2-opt TSP</option>}
                {flags.ENABLE_ACO && <option value="aco">Ant Colony (ACO)</option>}
                {flags.ENABLE_RL_AGENT && <option value="rl">RL Agent</option>}
              </select>
            </div>
          </div>

          {/* Run Button */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="w-full py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {isRunning ? (
              <><span className="animate-spin">⚙️</span> Running...</>
            ) : (
              <><Play className="w-4 h-4" /> Run Scenario</>
            )}
          </button>

          {/* Results Comparison Table */}
          {scenarioResults.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <BarChart3 className="w-3 h-3" /> Results ({scenarioResults.length} runs)
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="text-left py-1 pr-2">Scenario</th>
                      <th className="text-right py-1 pr-2">Dist</th>
                      <th className="text-right py-1 pr-2">Agents</th>
                      <th className="text-right py-1">Fuel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenarioResults.slice(-5).map((r, i) => (
                      <tr key={i} className="border-t border-slate-700/50">
                        <td className="py-1 pr-2 text-gray-300 truncate max-w-[80px]">{r.name}</td>
                        <td className="py-1 pr-2 text-right text-cyan-400">{r.totalDistance}</td>
                        <td className="py-1 pr-2 text-right text-purple-400">{r.numAgents}</td>
                        <td className="py-1 text-right text-yellow-400">{r.totalFuel?.toFixed(1) ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
