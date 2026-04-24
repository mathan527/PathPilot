/**
 * AlgorithmChart — Recharts-based Algorithm Comparison Visualization
 * Renders bar, line, and radar charts comparing algorithm performance.
 * Feature flagged: shown only when ENABLE_ALGO_COMPARISON is true.
 */

import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line
} from 'recharts';

const ALGO_COLORS = {
  astar  : '#3b82f6',
  bfs    : '#10b981',
  greedy : '#f59e0b',
  twoopt : '#8b5cf6',
  mst    : '#ec4899',
  rl     : '#ef4444',
  aco    : '#14b8a6',
};

const ALGO_LABELS = {
  astar  : 'A*',
  bfs    : 'BFS',
  greedy : 'Greedy',
  twoopt : '2-opt',
  mst    : 'MST',
  rl     : 'RL Agent',
  aco    : 'ACO',
};

/** Custom tooltip for recharts */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-xl text-xs">
      <p className="text-gray-300 font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="flex justify-between gap-4">
          <span>{p.name}</span>
          <span className="font-bold">{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</span>
        </p>
      ))}
    </div>
  );
};

export default function AlgorithmChart({ algorithmResults = {}, rlResult = null }) {
  // Build bar chart data: distance comparison
  const distanceData = useMemo(() => {
    return Object.entries(algorithmResults)
      .filter(([, r]) => r && r.success)
      .map(([key, r]) => ({
        algo: ALGO_LABELS[key] || key,
        Distance: r.distance ?? r.totalDistance ?? 0,
        Time: parseFloat(r.time ?? 0),
        color: ALGO_COLORS[key] || '#6b7280'
      }));
  }, [algorithmResults, rlResult]);

  // Build radar chart data: multi-dimension comparison
  const radarData = useMemo(() => {
    const allAlgos = Object.entries(algorithmResults).filter(([, r]) => r && r.success);
    if (allAlgos.length < 2) return [];

    const maxDist = Math.max(...allAlgos.map(([, r]) => r.distance ?? r.totalDistance ?? 0)) || 1;
    const maxTime = Math.max(...allAlgos.map(([, r]) => parseFloat(r.time ?? 0))) || 1;

    const metrics = ['Distance', 'Speed', 'Optimality'];
    return metrics.map(metric => {
      const entry = { metric };
      allAlgos.forEach(([key, r]) => {
        const dist = r.distance ?? r.totalDistance ?? 0;
        const time = parseFloat(r.time ?? 1);
        if (metric === 'Distance') entry[ALGO_LABELS[key] ?? key] = 100 - (dist / maxDist * 100);
        if (metric === 'Speed')    entry[ALGO_LABELS[key] ?? key] = 100 - (time / maxTime * 100);
        if (metric === 'Optimality') {
          // 2-opt improvement bonus
          const impr = r.improvement ?? 0;
          entry[ALGO_LABELS[key] ?? key] = Math.min(100, 60 + impr);
        }
      });
      return entry;
    });
  }, [algorithmResults]);

  // RL training history for line chart
  const rlHistory = rlResult?.trainingHistory ?? [];

  const hasAnyData = distanceData.length > 0;

  if (!hasAnyData) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
        Run algorithms to see comparison charts
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Distance Comparison Bar Chart */}
      <div>
        <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
          <span className="text-blue-400">📊</span> Distance Comparison
        </h4>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={distanceData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="algo" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Distance" fill="#3b82f6" radius={[4, 4, 0, 0]}>
              {distanceData.map((entry, index) => (
                <rect key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Compute Time Bar Chart */}
      <div>
        <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
          <span className="text-purple-400">⚡</span> Compute Time (ms)
        </h4>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={distanceData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="algo" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Time" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar Chart (when 2+ algorithms) */}
      {radarData.length > 0 && distanceData.length >= 2 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-emerald-400">🎯</span> Multi-Metric Radar
          </h4>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 9 }} />
              {distanceData.map((algoEntry, idx) => (
                <Radar
                  key={algoEntry.algo}
                  name={algoEntry.algo}
                  dataKey={algoEntry.algo}
                  stroke={Object.values(ALGO_COLORS)[idx] || '#6b7280'}
                  fill={Object.values(ALGO_COLORS)[idx] || '#6b7280'}
                  fillOpacity={0.15}
                />
              ))}
              <Legend wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* RL Training Progress Line Chart */}
      {rlHistory.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-red-400">🤖</span> RL Training Progress
          </h4>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={rlHistory} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="episode" tick={{ fill: '#94a3b8', fontSize: 9 }} label={{ value: 'Episode', fill: '#64748b', fontSize: 9, position: 'insideBottom', offset: -2 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 9 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="reward" stroke="#ef4444" strokeWidth={2} dot={false} name="Reward" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
