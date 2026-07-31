const db = require("../backend/config/db");

const PLACEHOLDERS = {
  "itm-004": "menu-pumpkin-risotto.png",
  "itm-005": "menu-mango-mojito.jpg",
  "itm-006": "menu-margarita.png",
};

const stmt = db.prepare("UPDATE dishes SET image = ? WHERE slug = ?");
let fixed = 0;
for (const [slug, placeholderImage] of Object.entries(PLACEHOLDERS)) {
  const result = stmt.run(placeholderImage, slug);
  if (result.changes > 0) fixed++;
}

console.log(`Set ${fixed} of ${Object.keys(PLACEHOLDERS).length} dishes to use a placeholder photo.`);
