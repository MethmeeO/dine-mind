const db = require("../backend/config/db");

const FIXES = {
  "itm-003": "menu-opu-fish.png",
  "itm-009": "menu-greek-salad.png",
};

const stmt = db.prepare("UPDATE dishes SET image = ? WHERE slug = ?");
let fixed = 0;
for (const [slug, correctImage] of Object.entries(FIXES)) {
  const result = stmt.run(correctImage, slug);
  if (result.changes > 0) fixed++;
}

console.log(`Fixed ${fixed} of ${Object.keys(FIXES).length} image references.`);
