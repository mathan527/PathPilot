import React, { useState } from 'react';
import {
  TrendingUp, Clock, Route, Target, BarChart3, Award,
  Zap, Fuel, Users, ChevronDown, ChevronUp, Brain
} from 'lucide-react';
import AlgorithmChart from '../visualization/AlgorithmChart';

const AnalyticsDashboard = ({
  algorithmResults = {},
  isSimulating,
  simulation = {},
  agents = [],
  agentMetrics = null,  // from AgentManager.getMetrics()
  rlResult = null,
  flags = {}
}) => {
  const [showCharts, setShowCharts] = useState(false);
  const [showAgentDetails, setShowAgentDetails] = useState(false);

  const algoList = [
    { key: 'astar',   name: 'A* Algorithm',    icon: Target,    color: 'text-blue-400',   borderColor: 'border-blue-500/30',   bgColor: 'bg-blue-500/10'   },
    { key: 'twoopt',  name: '2-opt TSP',        icon: TrendingUp, color: 'text-violet-400', borderColor: 'border-violet-500/30', bgColor: 'bg-violet-500/10' },
    { key: 'greedy',  name: 'Greedy',           icon: TrendingUp, color: 'text-green-400',  borderColor: 'border-green-500/30',  bgColor: 'bg-green-500/10'  },
    { key: 'mst',     name: 'MST Algorithm',    icon: Route,     color: 'text-purple-400', borderColor: 'border-purple-500/30', bgColor: 'bg-purple-500/10' },
    { key: 'bfs',     name: 'BFS Algorithm',    icon: BarChart3, color: 'text-yellow-400', borderColor: 'border-yellow-500/30', bgColor: 'bg-yellow-500/10' },
  ];

  // Overall stats (legacy + new metrics)
  const totalDistance   = agentMetrics?.totalDistance ?? (algorithmResults.greedy?.totalDistance || 0);
  const totalFuel       = agentMetrics?.totalFuel ?? 0;
  const totalDeliveries = agentMetrics?.totalDeliveries ?? (algorithmResults.greedy?.numberOfDeliveries || 0);
  const efficiencyScore = agentMetrics?.efficiencyScore ?? (() => {
    const a = algorithmResults.astar, b = algorithmResults.bfs;
    if (a?.success && b?.success && parseFloat(a.time) > 0)
      return ((parseFloat(b.time) / parseFloat(a.time)) * 100).toFixed(1);
    return '-';
  })();
  const utilization = agentMetrics?.agentUtilization ?? '-';

  return (
    <div className="space-y-4">

      {/* ── LIVE SIMULATION DASHBOARD ─────────────────── */}
      {(simulation.isRunning || simulation.isPaused || agents.length > 0) && (
        <div className="panel border-2 border-cyan-500/50 bg-gradient-to-br from-cyan-900/20 to-blue-900/20">
          <h2 className="text-base font-bold text-gray-100 mb-3 flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${simulation.isRunning ? 'bg-green-400 animate-pulse' : simulation.isPaused ? 'bg-yellow-400' : 'bg-gray-400'}`} />
            🎮 Live Simulation
          </h2>

          {simulation.totalSteps > 0 && (
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-cyan-300 font-semibold">Progress</span>
                <span className="text-cyan-400 font-mono">
                  {simulation.currentStep}/{simulation.totalSteps} ({((simulation.currentStep / simulation.totalSteps) * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-2.5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 transition-all duration-300"
                  style={{ width: `${(simulation.currentStep / simulation.totalSteps) * 100}%`, boxShadow: '0 0 8px rgba(6,182,212,0.5)' }}
                />
              </div>
            </div>
          )}

          {/* Live Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              { label: '⏱️ Elapsed', value: `${((simulation.timeElapsed || 0) / 1000).toFixed(1)}s`, color: 'text-cyan-400' },
              { label: '🎯 Deliveries', value: simulation.deliveriesCompleted || agentMetrics?.totalDeliveries || 0, color: 'text-green-400' },
              { label: '🚗 Agents', value: `${agents.filter(a => a.status !== 'completed').length}/${agents.length}`, color: 'text-blue-400' },
              { label: '📏 Distance', value: `${agents.reduce((s, a) => s + (a.distanceTraveled || 0), 0)}`, color: 'text-purple-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-900/50 rounded-lg p-2.5 border border-slate-700">
                <p className="text-xs text-gray-400">{label}</p>
                <p className={`text-base font-bold font-mono ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* NEW: Advanced Metrics Row */}
          {agentMetrics && (
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-slate-900/50 rounded-lg p-2 border border-amber-500/20 text-center">
                <Fuel className="w-3 h-3 text-amber-400 mx-auto mb-0.5" />
                <p className="text-xs text-amber-400 font-bold">{agentMetrics.totalFuel}</p>
                <p className="text-[9px] text-gray-500">Fuel Used</p>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-2 border border-emerald-500/20 text-center">
                <Zap className="w-3 h-3 text-emerald-400 mx-auto mb-0.5" />
                <p className="text-xs text-emerald-400 font-bold">{agentMetrics.efficiencyScore}%</p>
                <p className="text-[9px] text-gray-500">Efficiency</p>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-2 border border-indigo-500/20 text-center">
                <Users className="w-3 h-3 text-indigo-400 mx-auto mb-0.5" />
                <p className="text-xs text-indigo-400 font-bold">{agentMetrics.agentUtilization}%</p>
                <p className="text-[9px] text-gray-500">Utilization</p>
              </div>
            </div>
          )}

          {/* Agent Details Toggle */}
          {agents.length > 0 && (
            <div>
              <button
                onClick={() => setShowAgentDetails(p => !p)}
                className="w-full text-xs text-cyan-400 hover:text-cyan-300 flex items-center justify-center gap-1 py-1"
              >
                {showAgentDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                Agent Details
              </button>
              {showAgentDetails && (
                <div className="space-y-1.5 mt-2">
                  {agents.map(agent => (
                    <div key={agent.id} className="flex items-center justify-between p-2 bg-slate-900/40 rounded-md border border-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: agent.color, boxShadow: `0 0 6px ${agent.color}80` }} />
                        <div>
                          <span className="text-xs text-gray-300">{agent.name}</span>
                          {agent.vehicleType && <span className="text-[9px] text-gray-500 ml-1">({agent.vehicleType})</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-purple-400 font-mono">{agent.distanceTraveled ?? 0}u</span>
                        {agent.fuelRemaining !== undefined && (
                          <span className="text-amber-400 font-mono">{agent.fuelRemaining.toFixed(0)}⛽</span>
                        )}
                        <span className={`px-1.5 py-0.5 rounded font-semibold ${
                          agent.status === 'moving' ? 'bg-green-600/80 text-white' :
                          agent.status === 'completed' ? 'bg-blue-600/80 text-white' :
                          'bg-gray-600/80 text-gray-200'
                        }`}>{agent.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="text-[10px] text-cyan-500/70 mt-2 text-center">
            {simulation.isRunning ? `🟢 Running @ ${simulation.speed}ms/step` : simulation.isPaused ? '⏸️ Paused' : '⏹️ Stopped'}
          </p>
        </div>
      )}

      {/* ── OVERALL PERFORMANCE ─────────────────────────── */}
      <div className="panel">
        <h2 className="text-base font-bold text-gray-100 mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-yellow-400" /> Overall Performance
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Total Distance', value: totalDistance > 0 ? totalDistance.toFixed ? totalDistance.toFixed(1) : totalDistance : '-', color: 'text-primary-400' },
            { label: 'Deliveries',     value: totalDeliveries || '-',               color: 'text-green-400'   },
            { label: 'Efficiency',     value: efficiencyScore !== '-' ? `${efficiencyScore}%` : '-', color: 'text-yellow-400' },
            { label: 'Fuel Used',      value: totalFuel > 0 ? totalFuel : '-',     color: 'text-amber-400'   },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── ALGORITHM RESULTS ───────────────────────────── */}
      {algoList.map(({ key, name, icon: Icon, color, borderColor, bgColor }) => {
        const data = algorithmResults[key];
        if (!data) return null;
        const hasData = data.success;
        return (
          <div key={key} className="panel">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${color}`} />
                <h3 className="text-sm font-bold text-gray-100">{name}</h3>
              </div>
              <span className={`badge ${hasData ? 'badge-success' : 'badge-warning'} text-xs`}>
                {hasData ? '✅ Done' : '⏳ No data'}
              </span>
            </div>

            {hasData ? (
              <div className="space-y-2">
                {[
                  data.distance !== undefined    && { label: 'Path Length',    value: `${data.distance.toFixed(2)} units` },
                  data.totalDistance !== undefined && { label: 'Total Distance', value: `${data.totalDistance.toFixed(2)} units` },
                  data.improvement !== undefined  && { label: 'Improvement',    value: `${data.improvement.toFixed(1)}%` },
                  data.explored?.length           && { label: 'Nodes Explored', value: data.explored.length },
                  data.numberOfDeliveries         && { label: 'Deliveries',     value: data.numberOfDeliveries },
                  data.numberOfEdges              && { label: 'MST Edges',      value: data.numberOfEdges },
                  data.iterations                 && { label: 'Iterations',     value: data.iterations },
                  { label: 'Compute Time',          value: `${data.time ?? 0} ms` },
                ].filter(Boolean).map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center p-2 bg-slate-800/50 rounded-lg text-sm">
                    <span className="text-gray-400">{label}</span>
                    <span className="font-bold text-gray-100">{value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-gray-500 py-4">Run algorithm to see results</p>
            )}
          </div>
        );
      })}

      {/* RL Result Card */}
      {rlResult && (
        <div className="panel border border-red-500/30">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-red-400" />
            <h3 className="text-sm font-bold text-gray-100">RL Agent</h3>
            <span className="badge badge-success text-xs">Trained</span>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Episodes',   value: rlResult.episodes },
              { label: 'Avg Reward', value: rlResult.avgReward },
              { label: 'Q-Table Size', value: rlResult.qTableSize },
              { label: 'Final ε',    value: rlResult.finalEpsilon },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center p-2 bg-slate-800/50 rounded-lg text-sm">
                <span className="text-gray-400">{label}</span>
                <span className="font-bold text-red-300">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── ALGORITHM COMPARISON CHARTS ─────────────────── */}
      {flags.ENABLE_ALGO_COMPARISON !== false && (
        <div className="panel">
          <button
            onClick={() => setShowCharts(p => !p)}
            className="w-full flex items-center justify-between"
          >
            <h2 className="text-base font-bold text-gray-100 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary-400" /> Algorithm Charts
            </h2>
            {showCharts ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {showCharts && (
            <div className="mt-4">
              <AlgorithmChart algorithmResults={algorithmResults} rlResult={rlResult} />
            </div>
          )}
        </div>
      )}

      {/* Delivery Order (Greedy / 2-opt) */}
      {(algorithmResults.greedy?.order || algorithmResults.twoopt?.route) && (
        <div className="panel">
          <h2 className="text-base font-bold text-gray-100 mb-3 flex items-center gap-2">
            <Route className="w-4 h-4 text-cyan-400" /> Delivery Order
          </h2>
          <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin">
            {(algorithmResults.twoopt?.route || algorithmResults.greedy?.order || []).map((point, idx) => (
              <div
                key={idx}
                className="p-2 bg-slate-800/50 rounded-lg border-l-4 border-cyan-500 flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-cyan-400">#{idx + 1}</span>
                  <span className="text-gray-300">({point.row}, {point.col})</span>
                </div>
                {point.isPriority && <span className="badge badge-danger text-xs">Priority</span>}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default AnalyticsDashboard;
