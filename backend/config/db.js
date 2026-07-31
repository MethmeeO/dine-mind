// Connects to a local SQLite database file (dine_mind.db)
// No separate database server needed — it's just a file in your project.
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "..", "..", "database", "dine_mind.db");
const db = new Database(dbPath);

module.exports = db;