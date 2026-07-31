const db = require("../config/db");

// Turns a raw DB row into the shape the frontend actually expects —
// ingredients/tags come back out of the DB as JSON text, parse them into
// real arrays, and use the slug ("itm-001") as the public id instead of
// the internal numeric row id (the frontend's exploded showcase has a
// hardcoded list of slugs it matches against).
function toApiShape(row) {
  return {
    id: row.slug,
    dbId: row.id, // the real numeric primary key — needed when adding this dish to a cart order
    name: row.name,
    category: row.category,
    price: row.price,
    image: row.image,
    shortDesc: row.short_desc,
    tags: row.tags ? JSON.parse(row.tags) : [],
    portionWeight: row.portion_weight,
    ingredients: row.ingredients ? JSON.parse(row.ingredients) : [],
  };
}

// GET /api/menu — full menu, used by the Menu page grid + the exploded showcase
exports.getAll = async (req, res) => {
  const rows = db.prepare("SELECT * FROM dishes WHERE slug IS NOT NULL ORDER BY category, name").all();
  res.json({ items: rows.map(toApiShape) });
};

// GET /api/menu/categories
exports.getCategories = async (req, res) => {
  const rows = db
    .prepare("SELECT DISTINCT category FROM dishes WHERE category IS NOT NULL ORDER BY category")
    .all();
  res.json({ categories: rows.map((r) => r.category) });
};

// GET /api/menu/items/:id — :id is the slug, e.g. "itm-003"
exports.getOne = async (req, res) => {
  const row = db.prepare("SELECT * FROM dishes WHERE slug = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Item not found." });
  res.json({ item: toApiShape(row) });
};

function nextSlug() {
  const row = db.prepare("SELECT slug FROM dishes WHERE slug LIKE 'itm-%' ORDER BY id DESC LIMIT 1").get();
  const n = row ? parseInt(row.slug.replace("itm-", ""), 10) + 1 : 1;
  return "itm-" + String(n).padStart(3, "0");
}

// POST /api/menu — manager adds a dish (Menu Editor page)
exports.create = async (req, res) => {
  const name = req.body.name;
  const category = req.body.category || req.body.meal_period || "";
  const price = req.body.price;
  const shortDesc = req.body.shortDesc || req.body.description || "";
  const image = req.body.image || req.body.image_url || "";
  const portionWeight = req.body.portionWeight || "";
  const tags = req.body.tags || [];
  const ingredients = req.body.ingredients || [];

  if (!name || price === undefined) {
    return res.status(400).json({ message: "Name and price are required." });
  }
  const slug = nextSlug();
  db.prepare(
    `INSERT INTO dishes (name, description, price, meal_period, image_url, slug, category, short_desc, image, portion_weight, ingredients, tags)
     VALUES (?, ?, ?, 'lunch', ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    name, shortDesc, price, image, slug, category,
    shortDesc, image, portionWeight,
    JSON.stringify(ingredients), JSON.stringify(tags)
  );
  res.json({ id: slug, name, category, price });
};

// PUT /api/menu/items/:id — manager edits a dish
exports.update = async (req, res) => {
  const existing = db.prepare("SELECT * FROM dishes WHERE slug = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Dish not found." });

  const name = req.body.name;
  const category = req.body.category || req.body.meal_period;
  const price = req.body.price;
  const shortDesc = req.body.shortDesc || req.body.description;
  const image = req.body.image || req.body.image_url;
  const portionWeight = req.body.portionWeight;
  const tags = req.body.tags;
  const ingredients = req.body.ingredients;

  db.prepare(
    `UPDATE dishes SET name = ?, category = ?, price = ?, short_desc = ?, description = ?,
       image = ?, image_url = ?, portion_weight = ?, ingredients = ?, tags = ?
     WHERE slug = ?`
  ).run(
    name ?? existing.name,
    category ?? existing.category,
    price ?? existing.price,
    shortDesc ?? existing.short_desc,
    shortDesc ?? existing.description,
    image ?? existing.image,
    image ?? existing.image_url,
    portionWeight ?? existing.portion_weight,
    ingredients ? JSON.stringify(ingredients) : existing.ingredients,
    tags ? JSON.stringify(tags) : existing.tags,
    req.params.id
  );
  res.json({ message: "Dish updated." });
};

// DELETE /api/menu/items/:id
exports.remove = async (req, res) => {
  const existing = db.prepare("SELECT * FROM dishes WHERE slug = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Dish not found." });
  db.prepare("DELETE FROM dishes WHERE slug = ?").run(req.params.id);
  res.json({ message: "Dish deleted." });
};