// server.js
const express = require('express');
const path = require('path');
const multer = require('multer');
const db = require('./db/database');

const app = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ── Photo upload setup ────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => cb(null, 'item_' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ── Items ─────────────────────────────────────────────────────
app.get('/api/items', (req, res) => {
  const { q, category } = req.query;
  let query = `SELECT * FROM items WHERE status = 'approved'`;
  const params = [];

  if (q) {
    query += ` AND (name LIKE ? OR description LIKE ? OR location_found LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (category && category !== 'all') {
    query += ` AND category = ?`;
    params.push(category);
  }
  query += ` ORDER BY date_found DESC`;

  res.json(db.prepare(query).all(...params));
});

app.post('/api/items', upload.single('photo'), (req, res) => {
  const { name, description, category, location_found, date_found } = req.body;
  const photo = req.file ? '/uploads/' + req.file.filename : null;

  db.prepare(`
    INSERT INTO items (name, description, category, location_found, date_found, photo)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, description, category, location_found, date_found, photo);

  res.json({ success: true, message: 'Item submitted! Pending admin approval.' });
});

// ── Claims ────────────────────────────────────────────────────
app.post('/api/claims', (req, res) => {
  const { item_id, claimant_name, claimant_email, claimant_id, description } = req.body;

  db.prepare(`
    INSERT INTO claims (item_id, claimant_name, claimant_email, claimant_id, description)
    VALUES (?, ?, ?, ?, ?)
  `).run(item_id, claimant_name, claimant_email, claimant_id, description);

  res.json({ success: true, message: 'Claim submitted!' });
});

// ── Admin ─────────────────────────────────────────────────────
app.get('/api/admin/items', (req, res) => {
  res.json(db.prepare(`SELECT * FROM items ORDER BY created_at DESC`).all());
});

app.get('/api/admin/claims', (req, res) => {
  res.json(db.prepare(`
    SELECT claims.*, items.name AS item_name
    FROM claims JOIN items ON claims.item_id = items.id
    ORDER BY claims.created_at DESC
  `).all());
});

app.patch('/api/admin/items/:id', (req, res) => {
  db.prepare(`UPDATE items SET status = ? WHERE id = ?`).run(req.body.status, req.params.id);
  res.json({ success: true });
});

app.delete('/api/admin/items/:id', (req, res) => {
  db.prepare(`DELETE FROM items WHERE id = ?`).run(req.params.id);
  res.json({ success: true });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('Running at http://localhost:' + PORT);
});