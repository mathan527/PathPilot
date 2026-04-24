/**
 * HeatmapOverlay — Demand Density Visualization
 * Renders a semi-transparent canvas overlay on top of the grid
 * showing delivery demand heatmap from DemandPredictor.
 * Colors: blue (low demand) → yellow → red (high demand)
 */

import React, { useEffect, useRef, useMemo } from 'react';

export default function HeatmapOverlay({ heatmapData, gridSize, cellSize = 32, opacity = 0.55 }) {
  const canvasRef = useRef(null);

  // Color interpolation: [0→blue, 0.5→yellow, 1→red]
  const getColor = (value) => {
    const v = Math.max(0, Math.min(1, value));
    const r = Math.round(v < 0.5 ? 30 + v * 2 * 225 : 255);
    const g = Math.round(v < 0.5 ? 100 + v * 2 * 155 : 255 - (v - 0.5) * 2 * 255);
    const b = Math.round(v < 0.5 ? 255 - v * 2 * 230 : 0);
    return `rgba(${r},${g},${b},${opacity})`;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !heatmapData) return;

    const ctx = canvas.getContext('2d');
    const w = gridSize * cellSize;
    const h = gridSize * cellSize;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const value = heatmapData[row]?.[col] ?? 0;
        if (value <= 0) continue;
        ctx.fillStyle = getColor(value);
        ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  }, [heatmapData, gridSize, cellSize, opacity]);

  if (!heatmapData) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 10,
        borderRadius: '8px'
      }}
    />
  );
}
