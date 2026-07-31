const db = require("../config/db");
const { calculateGST } = require("../utils/gstCalculator");

// GET /api/payments — the manager's live ledger of all invoices
exports.getAll = async (req, res) => {
  const invoices = db
    .prepare(
      `SELECT invoices.*, tables.table_number
       FROM invoices
       LEFT JOIN tables ON invoices.table_id = tables.id
       ORDER BY invoices.id DESC`
    )
    .all();
  res.json(invoices);
};

// POST /api/payments — called by the customer checkout page after "paying"
exports.create = async (req, res) => {
  const { table_id, subtotal } = req.body;
  if (!table_id || subtotal === undefined) {
    return res.status(400).json({ message: "table_id and subtotal are required." });
  }

  const { gst, total } = calculateGST(Number(subtotal));
  const stmt = db.prepare(
    `INSERT INTO invoices (table_id, subtotal, gst, total, paid_at)
     VALUES (?, ?, ?, ?, datetime('now'))`
  );
  const result = stmt.run(table_id, subtotal, gst, total);

  res.json({ id: result.lastInsertRowid, table_id, subtotal, gst, total });
};