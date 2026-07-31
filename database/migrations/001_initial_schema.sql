-- SQLite version — run this once to set up your database tables

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'staff' -- 'manager' or 'staff'
);

CREATE TABLE IF NOT EXISTS dishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  meal_period TEXT, -- 'breakfast', 'lunch', 'dinner'
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS dish_health_tags (
  dish_id INTEGER REFERENCES dishes(id),
  tag TEXT -- 'low_sodium', 'low_sugar', 'low_cholesterol'
);

CREATE TABLE IF NOT EXISTS tables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_number INTEGER NOT NULL,
  status TEXT DEFAULT 'empty' -- 'empty', 'active', 'ordered', 'paid'
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_id INTEGER REFERENCES tables(id),
  nickname TEXT,
  dish_id INTEGER REFERENCES dishes(id),
  quantity INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_id INTEGER REFERENCES tables(id),
  subtotal REAL,
  gst REAL,
  total REAL,
  paid_at TEXT
);
