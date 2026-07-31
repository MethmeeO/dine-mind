const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// POST /api/auth/register — creates a manager/staff account
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const stmt = db.prepare(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(name || "", email, password_hash, role || "staff");

  res.json({ id: result.lastInsertRowid, name, email, role: role || "staff" });
};

// POST /api/auth/login — checks credentials, returns a login token
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  const passwordMatches = bcrypt.compareSync(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};

// GET /api/auth/me — returns the logged-in user's info (used to check "am I still logged in?")
exports.getAll = async (req, res) => {
  res.json({ message: "Use /api/auth/login or /api/auth/register instead." });
};
exports.create = async (req, res) => {
  res.json({ message: "Use /api/auth/login or /api/auth/register instead." });
};