// Checks every dish's "image" field against what's actually sitting in
// frontend/assets/images/menu/ — catches exactly the kind of .jpg-vs-.png
// mismatch that's caused trouble before, any time you run it.
//
// Run anytime with: node database/check_images.js
// Safe to run as often as you like — it only reads, never changes anything.

const db = require("../backend/config/db");
const fs = require("fs");
const path = require("path");

const IMAGES_FOLDER = path.join(__dirname, "..", "frontend", "assets", "images", "menu");

console.log(`Checking against folder: ${IMAGES_FOLDER}\n`);

if (!fs.existsSync(IMAGES_FOLDER)) {
  console.error("That folder doesn't exist — check the path above is right.");
  process.exit(1);
}

const realFiles = fs.readdirSync(IMAGES_FOLDER);
const realFilesLower = realFiles.map((f) => f.toLowerCase());

const dishes = db.prepare("SELECT slug, name, image FROM dishes WHERE image IS NOT NULL AND image != ''").all();

let problems = 0;

console.log("=== Checking each dish's image ===");
dishes.forEach((dish) => {
  if (!dish.image) return;

  if (realFiles.includes(dish.image)) {
    console.log(`✅ ${dish.name.padEnd(28)} -> ${dish.image}`);
    return;
  }

  problems++;
  // See if it exists under a different case or extension, to give a specific hint
  const caseMatch = realFilesLower.indexOf(dish.image.toLowerCase());
  const baseName = dish.image.replace(/\.[^.]+$/, "");
  const extSwap = realFiles.find((f) => f.toLowerCase().startsWith(baseName.toLowerCase() + "."));

  if (extSwap) {
    console.log(`❌ ${dish.name.padEnd(28)} -> database says "${dish.image}", but the real file is "${extSwap}" (wrong extension)`);
  } else if (caseMatch !== -1) {
    console.log(`❌ ${dish.name.padEnd(28)} -> database says "${dish.image}", real file is "${realFiles[caseMatch]}" (wrong capitalization)`);
  } else {
    console.log(`❌ ${dish.name.padEnd(28)} -> database says "${dish.image}", but NO matching file exists at all in that folder`);
  }
});

// Also flag real image files that no dish is even using — not broken,
// just useful to know what's sitting there unused
const usedImages = new Set(dishes.map((d) => d.image));
const unused = realFiles.filter((f) => !usedImages.has(f) && f !== "logo.png" && f !== "menu-hero-bg.jpg");

console.log(`\n=== Summary ===`);
console.log(`${dishes.length - problems} of ${dishes.length} dish images are correctly matched.`);
if (problems > 0) {
  console.log(`${problems} problem(s) found — see the ❌ lines above.`);
} else {
  console.log(`Everything matches — no fixes needed right now.`);
}
if (unused.length > 0) {
  console.log(`\n(FYI, these image files exist but aren't used by any dish yet: ${unused.join(", ")})`);
}