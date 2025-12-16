// server.js
const express = require("express");
const Database = require("better-sqlite3");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// === DATABASE SETUP ===
const db = new Database("./visitors.db");

// Create table if not exists
db.run(`CREATE TABLE IF NOT EXISTS visitors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  company TEXT,
  purpose TEXT,
  date TEXT,
  photo BLOB
)`);

// === ROUTES ===

// Save visitor data
app.post("/save", (req, res) => {
  const { name, company, purpose, date, photo } = req.body;
  if (!name || !company || !purpose || !date) {
    return res.status(400).json({ message: "All fields required" });
  }

  db.run(
    `INSERT INTO visitors (name, company, purpose, date, photo) VALUES (?, ?, ?, ?, ?)`,
    [name, company, purpose, date, photo || null],
    function (err) {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ message: "Visitor saved", id: this.lastID });
    }
  );
});

// Get all visitors
app.get("/visitors", (req, res) => {
  db.all(`SELECT * FROM visitors ORDER BY id DESC`, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
