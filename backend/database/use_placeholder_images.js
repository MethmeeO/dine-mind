// Temporary fix: 3 dishes have no photo at all sitting in your images
// folder (Butternut Pumpkin Soup, Herbed Berry Passion, Smoked Old
// Fashioned). Rather than leave them broken, this points each one at an
// existing, thematically-similar photo you already have — so everything
// displays correctly right now. Swap these for real photos whenever you
// get the chance; just update the "image" column for that dish afterward.
//
// Run once with: node database/use_placeholder_images.js

const db = require("../backend/config/db");

const PLACEHOLDERS = {
  "itm-004": "menu-pumpkin-risotto.png", // Butternut Pumpkin Soup -> closest match, also pumpkin-based
  "itm-005": "menu-mango-mojito.jpg",    // Herbed Berry Passion -> another cold drink photo as a stand-in
  "itm-006": "menu-margarita.png",       // Smoked Old Fashioned -> another cocktail photo as a stand-in
};

const stmt = db.prepare("UPDATE dishes SET image = ? WHERE slug = ?");
let fixed = 0;
for (const [slug, placeholderImage] of Object.entries(PLACEHOLDERS)) {
  const result = stmt.run(placeholderImage, slug);
  if (result.changes > 0) fixed++;
}

console.log(`Set ${fixed} of ${Object.keys(PLACEHOLDERS).length} dishes to use a placeholder photo.`);
console.log(`Remember: these are temporary stand-ins, not the dish's real photo.`);