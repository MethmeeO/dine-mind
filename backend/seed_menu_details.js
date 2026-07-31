// Run this once with: node database/setup.js
// It creates dine_mind.db and loads your tables + sample data.
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "dine_mind.db");
const db = new Database(dbPath);

const schema = fs.readFileSync(path.join(__dirname, "migrations", "001_initial_schema.sql"), "utf8");
db.exec(schema);
console.log("Tables created.");

const roomCodeMigration = path.join(__dirname, "migrations", "002_add_room_code.sql");
if (fs.existsSync(roomCodeMigration)) {
  try {
    db.exec(fs.readFileSync(roomCodeMigration, "utf8"));
    console.log("room_code column added.");
  } catch (e) {
    if (!e.message.includes("duplicate column")) throw e;
  }
}

const gameResultsMigration = path.join(__dirname, "migrations", "003_add_game_results.sql");
if (fs.existsSync(gameResultsMigration)) {
  db.exec(fs.readFileSync(gameResultsMigration, "utf8"));
  console.log("game_results table added.");
}

// This one has several ALTER TABLE statements in it — unlike a single
// CREATE TABLE, each one needs its own duplicate-safe handling so re-running
// this script doesn't crash on the 2nd+ run (SQLite has no
// "ADD COLUMN IF NOT EXISTS", so we just run each statement separately and
// ignore "duplicate column" errors one at a time).
const menuDetailMigration = path.join(__dirname, "migrations", "004_add_menu_detail_columns.sql");
if (fs.existsSync(menuDetailMigration)) {
  const rawSql = fs.readFileSync(menuDetailMigration, "utf8");
  // Strip -- comments first (wherever they appear on a line), THEN split on
  // ";" — splitting first and filtering whole-line comments after was the
  // bug: a comment sitting right before a statement (with no semicolon of
  // its own) merged into the same chunk as that statement, so the whole
  // chunk got thrown away as "just a comment," silently dropping real SQL.
  const withoutComments = rawSql
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");
  const statements = withoutComments
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  statements.forEach((stmt) => {
    try {
      db.exec(stmt + ";");
    } catch (e) {
      if (!e.message.includes("duplicate column")) throw e;
    }
  });
  console.log(`Menu detail columns added (${statements.length} statements run).`);
}

const seedPath = path.join(__dirname, "seed", "sample_data.sql");
if (fs.existsSync(seedPath)) {
  const seed = fs.readFileSync(seedPath, "utf8");
  db.exec(seed);
  console.log("Sample data added.");
}

require("./seed/seed_menu_details.js"); // adds the 10 detailed items (ingredients, categories, etc.)

console.log("Database ready at:", dbPath);