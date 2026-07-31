const db = require("../backend/config/db");
const fs = require("fs");
const path = require("path");

const IMAGES_FOLDER = path.join(__dirname, "..", "frontend", "assets", "images", "menu");

console.log(`Checking against folder: ${IMAGES_FOLDER}\n`);

if (!fs.existsSync(IMAGES_FOLDER)) {
  console.error("That folder doesn't exist - check the path above is right.");
  process.exit(1);
}

const realFiles = fs.readdirSync(IMAGES_FOLDER);
const realFilesLower = realFiles.map((f) => f.toLowerCase());

const dishes = db.prepare("SELECT slug, name, image FROM dishes WHERE image IS NOT NULL AND image != ''").all();

let problems = 0;

console.log("=== Checking each dish image ===");
dishes.forEach((dish) => {
  if (!dish.image) return;

  if (realFiles.includes(dish.image)) {
    console.log(`OK: ${dish.name.padEnd(28)} -> ${dish.image}`);
    return;
  }

  problems++;
  const caseMatch = realFilesLower.indexOf(dish.image.toLowerCase());
  const baseName = dish.image.replace(/\.[^.]+$/, "");
  const extSwap = realFiles.find((f) => f.toLowerCase().startsWith(baseName.toLowerCase() + "."));

  if (extSwap) {
    console.log(`BROKEN: ${dish.name.padEnd(28)} -> database says "${dish.image}", but the real file is "${extSwap}" (wrong extension)`);
  } else if (caseMatch !== -1) {
    console.log(`BROKEN: ${dish.name.padEnd(28)} -> database says "${dish.image}", real file is "${realFiles[caseMatch]}" (wrong capitalization)`);
  } else {
    console.log(`BROKEN: ${dish.name.padEnd(28)} -> database says "${dish.image}", but NO matching file exists at all`);
  }
});

const usedImages = new Set(dishes.map((d) => d.image));
const unused = realFiles.filter((f) => !usedImages.has(f) && f !== "logo.png" && f !== "menu-hero-bg.jpg");

console.log(`\n=== Summary ===`);
console.log(`${dishes.length - problems} of ${dishes.length} dish images are correctly matched.`);
if (problems > 0) {
  console.log(`${problems} problem(s) found - see the BROKEN lines above.`);
} else {
  console.log(`Everything matches - no fixes needed right now.`);
}
