// backend/controllers/table.controller.js
const db = require("../config/sqlite");

function generateRoomCode() {
  return "TBL-" + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// POST /api/tables/join   body: { table_number, nickname }
function joinTable(req, res) {
  try {
    const { table_number, nickname } = req.body;
    if (!table_number || !nickname) {
      return res.status(400).json({ message: "Table number and nickname are required." });
    }

    let table = db.prepare("SELECT * FROM tables WHERE table_number = ?").get(table_number);

    if (!table) {
      return res.status(404).json({ message: `Table ${table_number} doesn't exist.` });
    }

    if (!table.room_code) {
      const roomCode = generateRoomCode();
      db.prepare("UPDATE tables SET room_code = ?, status = 'active' WHERE id = ?").run(roomCode, table.id);
      table = db.prepare("SELECT * FROM tables WHERE id = ?").get(table.id);
    } else if (table.status === "empty") {
      db.prepare("UPDATE tables SET status = 'active' WHERE id = ?").run(table.id);
    }

    res.json({
      table_id: table.id,
      table_number: table.table_number,
      room_code: table.room_code,
      nickname: nickname.trim(),
    });
  } catch (err) {
    res.status(500).json({ message: "Could not join that table." });
  }
}

// GET /api/tables   (manager dashboard)
function getTables(req, res) {
  try {
    const tables = db.prepare("SELECT * FROM tables ORDER BY table_number ASC").all();
    res.json({ tables });
  } catch (err) {
    res.status(500).json({ error: "Could not load tables." });
  }
}

// PATCH /api/tables/:id/status   body: { status }
function updateTableStatus(req, res) {
  try {
    const { status } = req.body;
    db.prepare("UPDATE tables SET status = ? WHERE id = ?").run(status, req.params.id);
    const table = db.prepare("SELECT * FROM tables WHERE id = ?").get(req.params.id);
    if (!table) return res.status(404).json({ error: "Table not found." });
    res.json({ table });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// POST /api/tables/:id/close
// Called by checkout after payment succeeds — marks the table paid and
// clears its room_code so the next group scanning in gets a fresh session.
function closeTable(req, res) {
  try {
    db.prepare("UPDATE tables SET status = 'paid', room_code = NULL WHERE id = ?").run(req.params.id);
    const table = db.prepare("SELECT * FROM tables WHERE id = ?").get(req.params.id);
    if (!table) return res.status(404).json({ error: "Table not found." });
    res.json({ table });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { joinTable, getTables, updateTableStatus, closeTable };