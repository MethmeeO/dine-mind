const db = require("../config/db");

// GET /api/game — recent Mint Match results (used by the manager's Gamification Studio)
exports.getAll = async (req, res) => {
  const results = db
    .prepare(
      `SELECT game_results.*, tables.table_number
       FROM game_results
       LEFT JOIN tables ON game_results.table_id = tables.id
       ORDER BY game_results.id DESC
       LIMIT 100`
    )
    .all();
  res.json(results);
};

// POST /api/game — called by the customer game page when a round finishes
// Body (solo):  { table_id, mode: "solo", moves, duration_seconds }
// Body (war):   { table_id, mode: "war", team_a_score, team_b_score, winner }
exports.create = async (req, res) => {
  const { table_id, mode, moves, duration_seconds, team_a_score, team_b_score, winner } = req.body;
  if (!mode) {
    return res.status(400).json({ message: "mode is required." });
  }

  const stmt = db.prepare(
    `INSERT INTO game_results (table_id, mode, moves, duration_seconds, team_a_score, team_b_score, winner)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(
    table_id ?? null,
    mode,
    moves ?? null,
    duration_seconds ?? null,
    team_a_score ?? null,
    team_b_score ?? null,
    winner ?? null
  );
  res.json({ id: result.lastInsertRowid, ...req.body });
};