/**
 * Export Utilities — PDF Reports & JSON Data Export
 *
 * PDF Export: uses browser print system with a print-specific CSS stylesheet.
 * JSON Export: serializes simulation state to downloadable JSON file.
 * No extra dependencies required (no jspdf / html2canvas).
 */

/**
 * Generate and print a PDF report of the simulation results.
 * Creates a print-ready HTML page and triggers window.print().
 *
 * @param {{
 *   metrics        : Object  - from AgentManager.getMetrics()
 *   algorithmResults: Object - { astar, greedy, twoopt, bfs, mst }
 *   agents         : Array   - agent state array
 *   gridSize       : number
 *   timestamp      : string  - ISO timestamp
 * }} reportData
 */
export function exportPDFReport(reportData) {
  const { metrics, algorithmResults, agents, gridSize, timestamp } = reportData;
  const date = timestamp ? new Date(timestamp).toLocaleString() : new Date().toLocaleString();

  const algoRows = Object.entries(algorithmResults || {})
    .filter(([, r]) => r && r.success)
    .map(([key, r]) => `
      <tr>
        <td>${key.toUpperCase()}</td>
        <td>${r.distance ?? r.totalDistance ?? '—'}</td>
        <td>${r.time ?? '—'} ms</td>
        <td>${r.improvement ? r.improvement.toFixed(1) + '%' : '—'}</td>
      </tr>`)
    .join('');

  const agentRows = (agents || []).map(a => `
    <tr>
      <td>${a.name || a.id}</td>
      <td>${a.vehicleType || 'car'}</td>
      <td>${a.distanceTraveled ?? 0}</td>
      <td>${a.deliveriesCompleted ?? 0}</td>
      <td>${(a.fuelUsed ?? 0).toFixed(1)}</td>
      <td><span class="badge ${a.status === 'completed' ? 'green' : 'yellow'}">${a.status}</span></td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>AI-Delivery-Pro Simulation Report</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 24px; color: #111; }
    h1 { font-size: 24px; color: #1e40af; margin-bottom: 4px; }
    .subtitle { color: #6b7280; font-size: 13px; margin-bottom: 24px; }
    .section { margin-bottom: 28px; }
    h2 { font-size: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 6px; color: #374151; }
    .metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
    .metric-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; text-align: center; }
    .metric-value { font-size: 28px; font-weight: 700; color: #1e40af; }
    .metric-label { font-size: 11px; color: #6b7280; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f3f4f6; font-weight: 600; text-align: left; padding: 8px 12px; border-bottom: 2px solid #e5e7eb; }
    td { padding: 7px 12px; border-bottom: 1px solid #f3f4f6; }
    tr:hover td { background: #f9fafb; }
    .badge { padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
    .badge.green { background: #d1fae5; color: #065f46; }
    .badge.yellow { background: #fef3c7; color: #92400e; }
    .footer { margin-top: 32px; font-size: 11px; color: #9ca3af; text-align: center; }
    @media print {
      body { padding: 12px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <h1>🚚 AI-Delivery-Pro — Simulation Report</h1>
  <div class="subtitle">Generated: ${date} | Grid: ${gridSize}×${gridSize}</div>

  <div class="section">
    <h2>📊 Overall Metrics</h2>
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-value">${metrics?.totalDeliveries ?? 0}</div>
        <div class="metric-label">Total Deliveries</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${metrics?.totalDistance ?? 0}</div>
        <div class="metric-label">Total Distance (steps)</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${metrics?.totalFuel ?? 0}</div>
        <div class="metric-label">Fuel Used</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${metrics?.efficiencyScore ?? 0}%</div>
        <div class="metric-label">Efficiency Score</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${metrics?.agentUtilization ?? 0}%</div>
        <div class="metric-label">Agent Utilization</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${metrics?.avgDeliveryTime?.toFixed(1) ?? 0}</div>
        <div class="metric-label">Avg Delivery Time (steps)</div>
      </div>
    </div>
  </div>

  ${algoRows ? `
  <div class="section">
    <h2>🧠 Algorithm Comparison</h2>
    <table>
      <thead><tr><th>Algorithm</th><th>Distance</th><th>Compute Time</th><th>Improvement</th></tr></thead>
      <tbody>${algoRows}</tbody>
    </table>
  </div>` : ''}

  ${agentRows ? `
  <div class="section">
    <h2>🚗 Agent Performance</h2>
    <table>
      <thead><tr><th>Agent</th><th>Vehicle</th><th>Distance</th><th>Deliveries</th><th>Fuel Used</th><th>Status</th></tr></thead>
      <tbody>${agentRows}</tbody>
    </table>
  </div>` : ''}

  <div class="footer">AI-Delivery-Pro — AI-Powered Logistics Optimization Platform</div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (win) {
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  }
}

/**
 * Download the current simulation state as a JSON file.
 * @param {Object} data - any serializable simulation data
 * @param {string} filename - base filename (without extension)
 */
export function exportJSON(data, filename = 'simulation') {
  const payload = JSON.stringify(
    { ...data, exportedAt: new Date().toISOString(), version: '2.0.0' },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
