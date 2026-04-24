/**
 * In-memory data store (used when DATABASE_URL is not set).
 * Swap these out with pg queries for production PostgreSQL.
 */
const store = {
  simulations: [],
  agentLogs: [],
};

module.exports = store;
