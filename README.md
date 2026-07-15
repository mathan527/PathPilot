# 🚚 PathPilot

<p align="center">
  <img src="https://img.shields.io/badge/status-active-brightgreen" alt="status" />
  <img src="https://img.shields.io/badge/frontend-React%20%2B%20Vite-646CFF?logo=vite&logoColor=white" alt="vite" />
  <img src="https://img.shields.io/badge/backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white" alt="node" />
  <img src="https://img.shields.io/badge/database-PostgreSQL--ready-336791?logo=postgresql&logoColor=white" alt="postgres" />
  <img src="https://img.shields.io/badge/styling-TailwindCSS-38B2AC?logo=tailwindcss&logoColor=white" alt="tailwind" />
</p>

<p align="center">
  <b>AI-Powered Delivery Optimization Platform</b><br/>
  Real-time simulation, route planning, demand prediction, and analytics — all in one place.
</p>

---


## 🌟 Overview

**PathPilot** is a smart delivery orchestration platform that simulates real-world logistics with AI agents, route optimization, and live analytics. It predicts demand, assigns vehicles intelligently, and visualizes performance so teams can cut delays, reduce fuel costs, and deliver faster with confident, data-driven decisions for modern city delivery operations.

At its core, PathPilot is a sandbox for logistics decision-making: spin up a delivery scenario, configure agents and vehicles, run a suite of classic and modern optimization algorithms against it, and watch the results play out on an interactive dashboard — all without touching a real fleet.

---

## 💡 Why PathPilot

Delivery networks are messy: traffic changes by the hour, demand spikes unpredictably, and every additional vehicle or stop multiplies the complexity of finding a good route. PathPilot exists to make that complexity explorable:

- **Simulate before you commit** — test routing strategies against synthetic or historical demand before touching a live fleet
- **Compare algorithms head-to-head** — see how a classic pathfinding algorithm stacks up against a learning-based approach on the same scenario
- **Predict, don't just react** — surface demand patterns ahead of time so vehicle assignment can get ahead of the curve
- **See it, don't just read it** — every simulation run produces a visual, explorable result, not just a table of numbers

---

## ✨ Features

| | |
|---|---|
| 🧪 **Delivery Simulation & Scenario Control** | Configure and run delivery scenarios with adjustable parameters — demand volume, vehicle count, service area, and more |
| 🧠 **AI/Algorithm Modules** | A*, BFS, Ant Colony Optimization (ACO), Hungarian Algorithm, Q-learning, and more, ready to plug into any scenario |
| 🚐 **Agent & Vehicle Configuration** | Define fleets with custom capacities, speeds, and starting positions |
| 📊 **Metrics & Results APIs** | Structured endpoints for pulling simulation outcomes into dashboards or external tools |
| 🗺️ **Visualization Dashboards & Overlays** | Interactive maps and charts that render routes, agent movement, and performance metrics in real time |
| 📈 **Demand Prediction** | Forecasting layer that anticipates delivery volume so routing decisions can be made proactively |
| 🗄️ **PostgreSQL-Ready Data Layer** | Schema and store utilities designed to drop into a PostgreSQL-backed persistence layer |

---

## 🏗 Architecture

PathPilot is organized as a decoupled frontend/backend pair, with a simulation and algorithm layer sitting behind the API.

```
┌────────────────────┐        ┌─────────────────────┐        ┌─────────────────────┐
│   React + Vite UI   │ ─────▶ │   Express API Layer  │ ─────▶ │  Simulation Engine   │
│ (dashboards, maps,  │ ◀───── │  (routes, controllers│ ◀───── │  (agents, vehicles,  │
│  scenario controls) │        │   validation)         │        │   scenario state)     │
└────────────────────┘        └─────────────────────┘        └─────────┬───────────┘
                                                                          │
                                                                          ▼
                                                              ┌─────────────────────┐
                                                              │  Algorithm Modules   │
                                                              │  A* · BFS · ACO ·    │
                                                              │  Hungarian · Q-learn │
                                                              └─────────┬───────────┘
                                                                          │
                                                                          ▼
                                                              ┌─────────────────────┐
                                                              │  Data / Store Layer  │
                                                              │  (PostgreSQL-ready)  │
                                                              └─────────────────────┘
```

1. **Frontend** renders scenario controls, live simulation state, and analytics dashboards.
2. **Express API Layer** exposes endpoints for starting simulations, configuring agents/vehicles, and retrieving metrics.
3. **Simulation Engine** advances scenario state over time — moving vehicles, generating demand events, tracking delivery outcomes.
4. **Algorithm Modules** are invoked by the simulation engine to make routing and assignment decisions at each step.
5. **Data / Store Layer** persists scenario configuration and results using PostgreSQL-ready schema and store utilities.

---

## 🗂️ Project Structure

```
PathPilot/
├── backend/                 # Express API and simulation/algorithm logic
│   ├── routes/               # API route definitions
│   ├── controllers/          # Request handlers
│   ├── algorithms/           # A*, BFS, ACO, Hungarian, Q-learning implementations
│   ├── simulation/           # Simulation engine and scenario state management
│   └── store/                # PostgreSQL-ready schema and data access utilities
├── src/                      # React + Vite frontend source
│   ├── components/           # UI components (dashboards, overlays, controls)
│   ├── pages/                # Top-level views
│   ├── hooks/                # Custom React hooks
│   └── utils/                # Frontend helper utilities
├── index.html                # Vite entry HTML
├── package.json               # Frontend dependencies and scripts
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── .gitignore
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React |
| Build Tool | Vite |
| Styling | TailwindCSS |
| Backend Runtime | Node.js |
| Backend Framework | Express |
| Database Layer | PostgreSQL-ready schema/store utilities |
| Algorithms | A*, BFS, Ant Colony Optimization, Hungarian Algorithm, Q-learning |

---

## 🧠 AI & Algorithm Modules

PathPilot ships with a library of classic and learning-based algorithms that can be swapped in and out per scenario:

- **A\*** — heuristic-driven shortest-path search, used for single-vehicle route planning where a good cost estimate to the goal is available
- **BFS (Breadth-First Search)** — unweighted shortest-path search, useful as a baseline or for grid-based scenarios without meaningful edge costs
- **ACO (Ant Colony Optimization)** — a population-based metaheuristic well suited to multi-stop routing problems (e.g., traveling-salesman-style delivery routes)
- **Hungarian Algorithm** — optimal assignment solver, used to match vehicles to delivery jobs (or agents to tasks) in a way that minimizes total cost
- **Q-learning** — a reinforcement learning approach that lets an agent learn routing or dispatch policies over repeated simulation episodes rather than relying on a hand-coded heuristic

Each module is designed to be run independently or compared side-by-side against the same scenario, so you can see which strategy performs best under a given demand pattern.

---

## 🧪 Simulation Engine

The simulation engine advances a delivery scenario step by step:

- **Scenario state** tracks vehicle positions, pending deliveries, and elapsed time
- **Demand events** are generated according to the scenario's configured demand model
- **Agent decisions** (route selection, vehicle assignment) are delegated to whichever algorithm module the scenario is configured to use
- **Outcome tracking** records completed deliveries, distances traveled, and time elapsed for later analysis

Scenarios can be paused, stepped through manually, or run to completion, which makes the engine useful both for live demos and for batch algorithm comparisons.

---

## 📈 Demand Prediction

The demand prediction layer anticipates delivery volume ahead of time, so vehicle assignment can be proactive rather than purely reactive. This lets scenarios explore questions like:

- How does pre-positioning vehicles based on predicted demand affect average delivery time?
- Which algorithm handles a sudden demand spike most gracefully?
- How much does prediction accuracy matter to overall fleet efficiency?

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- npm v9+
- (Optional) A running PostgreSQL instance if you want persistence beyond in-memory state

### Frontend Setup

From the project root:

```bash
git clone https://github.com/mathan527/PathPilot.git
cd PathPilot

# install dependencies
npm install

# run the dev server
npm run dev
```

The frontend will be available at the local address printed by Vite (typically `http://localhost:5173`).

### Backend Setup

From the `backend/` directory:

```bash
cd backend
npm install
npm start
```

By default the API server listens locally; check `backend/` configuration for the exact port and update your frontend's API base URL to match if needed.

### Environment Variables

| Variable | Location | Description |
|---|---|---|
| `PORT` | backend | Port the Express API listens on |
| `DATABASE_URL` | backend | PostgreSQL connection string, if persistence is enabled |
| `NODE_ENV` | backend | `development` / `production` |
| `VITE_API_BASE_URL` | frontend | Base URL the frontend uses to reach the backend API |

Create a `.env` file in `backend/` (and optionally one in the project root for Vite) to hold these values locally — avoid committing real credentials.

---

## 🗄️ Database Layer

PathPilot's backend includes PostgreSQL-ready schema and store utilities, meaning:

- Data access is written against a schema designed for PostgreSQL from the start
- Simulation results, scenario configurations, and metrics can be persisted rather than living only in memory
- Swapping in a real PostgreSQL instance is a matter of providing a `DATABASE_URL` rather than rewriting data access code

If no database is configured, the platform can still run scenarios using in-memory state, which is useful for quick local experimentation.

---

## 🚐 Agent & Vehicle Configuration

Scenarios are built around configurable agents and vehicles:

- **Vehicle count** — how many delivery vehicles are active in the scenario
- **Capacity** — how many deliveries a vehicle can carry at once
- **Speed** — how quickly a vehicle moves through the simulated environment
- **Starting position** — where each vehicle begins the scenario
- **Agent strategy** — which algorithm module governs that agent's routing/assignment decisions

This configuration can be adjusted per scenario run, making it straightforward to A/B test fleet composition alongside algorithm choice.

---

## 📡 API Reference

The exact route paths depend on the backend's route definitions in `backend/routes/` — the shapes below describe the intended request/response contracts.

### Simulation Endpoints

**`POST /api/simulation/start`** — start a new simulation with a given scenario configuration

```json
{
  "vehicleCount": 5,
  "demandProfile": "peak-hour",
  "algorithm": "aco"
}
```

**`POST /api/simulation/step`** — advance a running simulation by one tick

**`POST /api/simulation/stop`** — stop and finalize a running simulation

**`GET /api/simulation/:id/state`** — get the current state of a simulation

### Route & Algorithm Endpoints

**`POST /api/route/plan`** — compute a route between two points using a specified algorithm

```json
{
  "algorithm": "a_star",
  "start": { "lat": 12.97, "lng": 77.59 },
  "end": { "lat": 13.02, "lng": 77.65 }
}
```

**`POST /api/assign`** — solve a vehicle-to-job assignment problem using the Hungarian algorithm

```json
{
  "vehicles": ["v1", "v2", "v3"],
  "jobs": ["j1", "j2", "j3"]
}
```

### Metrics & Results Endpoints

**`GET /api/simulation/:id/metrics`** — retrieve summary metrics for a completed or in-progress simulation

```json
{
  "deliveriesCompleted": 42,
  "averageDeliveryTime": 18.4,
  "totalDistanceTraveled": 231.7
}
```

**`GET /api/simulation/:id/results`** — retrieve the full result log for a simulation run, suitable for feeding into the visualization dashboards

### Error Responses

```json
{
  "error": {
    "code": "SIMULATION_NOT_FOUND",
    "message": "No simulation exists with the given ID."
  }
}
```

Common error codes: `INVALID_SCENARIO`, `SIMULATION_NOT_FOUND`, `ALGORITHM_NOT_SUPPORTED`, `INTERNAL_ERROR`.

---

## 📊 Visualization & Dashboards

The frontend renders simulation state and results using:

- **Map overlays** showing vehicle positions, planned routes, and delivery points in real time
- **Metrics dashboards** summarizing delivery counts, average times, and distance traveled
- **Comparison views** for running the same scenario under different algorithms and visually comparing outcomes

Because the frontend is built with React + Vite + TailwindCSS, dashboard components are composable and can be extended with new chart types or overlays without a full rebuild of the UI.

---

## 🎛️ Scenario Control

Scenario control lets you adjust simulation parameters before or during a run:

- Toggle between demand profiles (e.g., steady-state vs. peak-hour spikes)
- Swap the active algorithm mid-comparison
- Adjust vehicle count and capacity
- Reset or replay a scenario with the same random seed for reproducible comparisons

---

## 📜 Scripts

| Command | Location | Description |
|---|---|---|
| `npm run dev` | root | Start the Vite dev server for the frontend |
| `npm run build` | root | Build the frontend for production |
| `npm run preview` | root | Preview the production frontend build locally |
| `npm start` | `backend/` | Start the Express API server |
| `npm run dev` | `backend/` | Start the API server with hot reload (if configured) |

---

## 🧪 Testing

While a dedicated test suite is still being expanded, recommended testing focus areas include:

- **Algorithm correctness** — verifying that A*, BFS, ACO, Hungarian, and Q-learning modules produce valid, optimal (or near-optimal) results on known test cases
- **Simulation determinism** — confirming that scenarios with the same seed produce reproducible results
- **API contract tests** — validating request/response shapes for each endpoint
- **Frontend rendering** — snapshot or interaction tests for dashboard components

Contributions that add test coverage in these areas are especially welcome.

---

## ⚡ Performance Considerations

- **ACO and Q-learning** are more computationally expensive than A*/BFS — consider capping iteration counts or episode counts for real-time dashboard use
- **Large vehicle/job counts** feeding into the Hungarian algorithm scale cubically in the worst case; batch or partition large assignment problems where possible
- **Simulation step frequency** can be tuned to balance visual smoothness against backend load — slower step intervals reduce API traffic for live dashboards

---

## 🚢 Deployment

### Docker

```dockerfile
# Backend
FROM node:18-alpine AS backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --production
COPY backend/ .
EXPOSE 4000
CMD ["npm", "start"]
```

```dockerfile
# Frontend (multi-stage build served via a static server)
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### Frontend (Vercel / Netlify)

1. Point the platform at the project root
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set `VITE_API_BASE_URL` to your deployed backend's URL

### Backend (Render / Railway)

1. Point the platform at the `backend/` directory
2. Build command: `npm install`
3. Start command: `npm start`
4. Set `DATABASE_URL`, `PORT`, and any other required environment variables

---

## 🩺 Troubleshooting

| Problem | Likely Cause | Fix |
|---|---|---|
| Frontend can't reach the API | `VITE_API_BASE_URL` not set or incorrect | Confirm it points at the running backend's address and port |
| Simulation never advances | Simulation engine not stepped/ticked | Call `/api/simulation/step` or check the auto-step interval configuration |
| Assignment endpoint errors on large inputs | Hungarian algorithm scaling limits | Reduce vehicle/job count per request or batch the assignment problem |
| Database features not working | `DATABASE_URL` not configured | Set up a PostgreSQL instance and provide the connection string, or rely on in-memory state |
| Styling looks broken after changes | Tailwind config not rebuilt | Restart the Vite dev server after editing `tailwind.config.js` |

---

## ❓ FAQ

**Do I need PostgreSQL to run PathPilot locally?**
No — the platform can run scenarios using in-memory state. PostgreSQL is there for when you want persistence across sessions.

**Can I add my own algorithm module?**
Yes — algorithm modules live in `backend/algorithms/` and are designed to be added alongside the existing A*, BFS, ACO, Hungarian, and Q-learning implementations.

**Can I compare multiple algorithms on the same scenario?**
Yes — scenario control supports swapping the active algorithm and replaying the same scenario configuration for direct comparison.

**Is the frontend usable without the backend running?**
No — the dashboards and simulation controls depend on the Express API for scenario state and results.

---

## 🗺️ Roadmap

- [ ] Expanded automated test suite for algorithm correctness
- [ ] Historical demand data import for realistic scenario seeding
- [ ] Multi-region simulation support
- [ ] Additional algorithm modules (e.g., genetic algorithms, simulated annealing)
- [ ] Exportable simulation reports (PDF/CSV)
- [ ] Authenticated multi-user scenario management

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m "Add my feature"`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

Please keep PRs focused, and include tests or example scenarios where applicable.

---

## 📋 Code of Conduct

Be respectful, constructive, and welcoming. Harassment or discrimination of any kind will not be tolerated.

---

## 📜 License

License details are not yet specified for this project. If you intend to reuse PathPilot's code, please check with the repository owner or add a `LICENSE` file to the repo.

---

## 🙏 Acknowledgements

- The open-source communities behind React, Vite, TailwindCSS, Node.js, and Express
- Classic algorithms research (A*, BFS, Hungarian Algorithm) and metaheuristic/RL research (ACO, Q-learning) that underpin the optimization modules

---


<p align="center"><i>PathPilot — plan smarter, deliver faster.</i></p>
