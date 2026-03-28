// db/database.js
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'lostandfound.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT NOT NULL,
    description    TEXT NOT NULL,
    category       TEXT NOT NULL,
    location_found TEXT NOT NULL,
    date_found     TEXT NOT NULL,
    photo          TEXT,
    status         TEXT DEFAULT 'pending',
    created_at     TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS claims (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id        INTEGER NOT NULL,
    claimant_name  TEXT NOT NULL,
    claimant_email TEXT NOT NULL,
    claimant_id    TEXT NOT NULL,
    description    TEXT NOT NULL,
    status         TEXT DEFAULT 'pending',
    created_at     TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (item_id) REFERENCES items(id)
  );
`);

module.exports = db;