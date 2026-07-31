const db = require("../config/db");

// GET /api/orders/:tableId — everything ordered so far for this table (the cart)
exports.getByTable = async (req, res) => {
  const orders = db
    .prepare(
      `SELECT orders.*, dishes.name AS dish_name, dishes.price AS dish_price, dishes.image_url AS dish_image
       FROM orders
       JOIN dishes ON orders.dish_id = dishes.id
       WHERE orders.table_id = ?
       ORDER BY orders.id`
    )
    .all(req.params.tableId);
  res.json(orders);
};

// POST /api/orders — add a dish to the cart
// Body: { table_id, nickname, dish_id, quantity }
exports.create = async (req, res) => {
  const { table_id, nickname, dish_id, quantity } = req.body;
  if (!table_id || !dish_id) {
    return res.status(400).json({ message: "table_id and dish_id are required." });
  }

  const stmt = db.prepare(
    "INSERT INTO orders (table_id, nickname, dish_id, quantity) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(table_id, nickname || "Guest", dish_id, quantity || 1);
  res.json({ id: result.lastInsertRowid, table_id, nickname, dish_id, quantity: quantity || 1 });
};

// PUT /api/orders/:id — change quantity
exports.update = async (req, res) => {
  const { quantity } = req.body;
  const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Order item not found." });

  db.prepare("UPDATE orders SET quantity = ? WHERE id = ?").run(quantity, req.params.id);
  res.json({ message: "Quantity updated." });
};

// DELETE /api/orders/:id — remove an item from the cart
exports.remove = async (req, res) => {
  db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
  res.json({ message: "Item removed." });
};