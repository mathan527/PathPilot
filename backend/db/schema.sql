-- AI-Delivery-Pro PostgreSQL Schema
-- Run against a fresh database: psql -d your_db -f schema.sql

CREATE TABLE IF NOT EXISTS simulations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(255),
  grid_size       INTEGER NOT NULL,
  algorithm       VARCHAR(50),
  vehicle_type    VARCHAR(50) DEFAULT 'car',
  total_distance  NUMERIC(10,2),
  total_deliveries INTEGER DEFAULT 0,
  total_fuel      NUMERIC(10,2) DEFAULT 0,
  efficiency_score NUMERIC(5,2) DEFAULT 0,
  time_elapsed_ms  INTEGER DEFAULT 0,
  agent_count     INTEGER DEFAULT 1,
  grid_snapshot   JSONB,          -- serialized grid state
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id   UUID REFERENCES simulations(id) ON DELETE CASCADE,
  agent_id        VARCHAR(50) NOT NULL,
  agent_name      VARCHAR(100),
  vehicle_type    VARCHAR(50) DEFAULT 'car',
  distance_traveled INTEGER DEFAULT 0,
  deliveries_completed INTEGER DEFAULT 0,
  fuel_used       NUMERIC(10,2) DEFAULT 0,
  fuel_remaining  NUMERIC(10,2) DEFAULT 0,
  status          VARCHAR(20) DEFAULT 'completed',
  path            JSONB,          -- serialized path array
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS metrics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulation_id   UUID REFERENCES simulations(id) ON DELETE CASCADE,
  algorithm       VARCHAR(50) NOT NULL,
  distance        NUMERIC(10,2),
  compute_time_ms NUMERIC(10,3),
  nodes_explored  INTEGER,
  improvement_pct NUMERIC(5,2),
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for time-series queries
CREATE INDEX IF NOT EXISTS idx_simulations_created ON simulations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_logs_sim ON agent_logs(simulation_id);
CREATE INDEX IF NOT EXISTS idx_metrics_sim ON metrics(simulation_id);

-- View: aggregate stats per simulation
CREATE OR REPLACE VIEW v_simulation_summary AS
SELECT
  s.id,
  s.name,
  s.grid_size,
  s.algorithm,
  s.vehicle_type,
  s.total_distance,
  s.total_deliveries,
  s.total_fuel,
  s.efficiency_score,
  s.agent_count,
  s.created_at,
  COUNT(al.id) AS agent_records
FROM simulations s
LEFT JOIN agent_logs al ON al.simulation_id = s.id
GROUP BY s.id;
