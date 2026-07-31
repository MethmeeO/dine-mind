const db = require("../config/db");

const ELDERCARE_TAGS = ["eldercare", "low-sodium", "low-sugar", "diabetic-friendly"];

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

function allDishesWithTags() {
  return db
    .prepare("SELECT * FROM dishes WHERE slug IS NOT NULL AND tags IS NOT NULL")
    .all()
    .map((row) => ({ row, tags: JSON.parse(row.tags) }));
}

// GET /api/eldercare/menu — dishes tagged for eldercare browsing
exports.getEldercareMenu = async (req, res) => {
  const matches = allDishesWithTags()
    .filter(({ tags }) => tags.some((t) => ELDERCARE_TAGS.includes(t)))
    .map(({ row }) => toApiShape(row));
  res.json({ items: matches });
};

// ---------- Manager side: eldercare-settings page (tags dishes individually,
// using the OLDER dish_health_tags table + underscore-style tag names like
// "low_sodium"). This is a SEPARATE tagging system from the dishes.tags JSON
// column above (which uses hyphenated tags like "low-sodium") — they don't
// currently sync with each other. Flagging this as a known gap: right now,
// tagging a dish via the manager's Eldercare Settings page does NOT affect
// what shows up on the customer-facing Eldercare quiz/browse page, since
// they read from two different places. Worth unifying later.
const VALID_LEGACY_TAGS = ["low_sodium", "low_sugar", "low_cholesterol"];

// GET /api/eldercare — every dish + its legacy tags (manager settings page)
exports.getAll = async (req, res) => {
  const dishId = req.params.dishId || req.query.dishId;
  if (!dishId) {
    const dishes = db.prepare("SELECT id, name FROM dishes").all();
    const tagStmt = db.prepare("SELECT tag FROM dish_health_tags WHERE dish_id = ?");
    const result = dishes.map((d) => ({ ...d, tags: tagStmt.all(d.id).map((t) => t.tag) }));
    return res.json(result);
  }
  const tags = db.prepare("SELECT tag FROM dish_health_tags WHERE dish_id = ?").all(dishId);
  res.json(tags.map((t) => t.tag));
};

// POST /api/eldercare — manager sets a dish's legacy tags
exports.create = async (req, res) => {
  const { dish_id, tags } = req.body;
  if (!dish_id || !Array.isArray(tags)) {
    return res.status(400).json({ message: "dish_id and tags[] are required." });
  }
  const invalid = tags.filter((t) => !VALID_LEGACY_TAGS.includes(t));
  if (invalid.length) {
    return res.status(400).json({ message: `Unknown tag(s): ${invalid.join(", ")}` });
  }
  db.prepare("DELETE FROM dish_health_tags WHERE dish_id = ?").run(dish_id);
  const insert = db.prepare("INSERT INTO dish_health_tags (dish_id, tag) VALUES (?, ?)");
  tags.forEach((tag) => insert.run(dish_id, tag));
  res.json({ dish_id, tags });
};

// POST /api/eldercare/quiz
// Body: { avoidSodium, avoidSugar, diabeticFriendly, needsSoftTexture }
exports.submitQuiz = async (req, res) => {
  const { avoidSodium, avoidSugar, diabeticFriendly, needsSoftTexture } = req.body;
  const requiredTags = [];
  if (avoidSodium) requiredTags.push("low-sodium");
  if (avoidSugar) requiredTags.push("low-sugar");
  if (diabeticFriendly) requiredTags.push("diabetic-friendly");
  if (needsSoftTexture) requiredTags.push("eldercare");

  const all = allDishesWithTags();

  let matches;
  if (requiredTags.length > 0) {
    // must have ALL selected tags
    matches = all.filter(({ tags }) => requiredTags.every((t) => tags.includes(t)));
  } else {
    matches = all.filter(({ tags }) => tags.some((t) => ELDERCARE_TAGS.includes(t)));
  }

  let usedFallback = false;
  if (matches.length === 0) {
    usedFallback = true;
    matches = all.filter(({ tags }) => tags.some((t) => ELDERCARE_TAGS.includes(t)));
  }

  res.json({
    recommendations: matches.map(({ row }) => toApiShape(row)),
    usedFallback,
    appliedTags: requiredTags,
  });
};