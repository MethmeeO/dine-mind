// backend/config/sqlite.js
//
// Opens the SQLite database that database/setup.js creates at
// database/dine_mind.db. This is separate from the Mongo connection in
// config/db.js — the two currently coexist (Mongo still powers Menu/Eldercare
// until those are rebuilt against this schema too).

const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "..", "..", "database", "dine_mind.db");
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

module.exports = db;