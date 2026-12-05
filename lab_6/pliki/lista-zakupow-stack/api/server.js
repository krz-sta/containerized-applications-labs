// Lista zakupów - API REST z bazą PostgreSQL (tabela items)
const express = require('express');
const os = require('os');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: 5432,
  database: process.env.DB_NAME || 'zakupy',
  user: process.env.DB_USER || 'zakupy',
  password: process.env.DB_PASSWORD,
});

async function initDb() {
  await pool.query(`CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    qty INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
}

app.get('/api/items', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, qty FROM items ORDER BY id');
  res.json(rows);
});

app.post('/api/items', async (req, res) => {
  const name = (req.body && req.body.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'pole name jest wymagane' });
  }
  const qty = Number.parseInt(req.body.qty, 10) || 1;
  const { rows } = await pool.query(
    'INSERT INTO items (name, qty) VALUES ($1, $2) RETURNING id, name, qty',
    [name, qty]
  );
  res.status(201).json(rows[0]);
});

app.delete('/api/items/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const result = await pool.query('DELETE FROM items WHERE id = $1', [id]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'nie ma takiej pozycji' });
  }
  res.status(204).end();
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'ok', host: os.hostname() });
  } catch (err) {
    res.status(503).json({ status: 'error', db: err.message });
  }
});

initDb()
  .then(() => app.listen(PORT, () => console.log(`lista-zakupow api nasluchuje na porcie ${PORT}`)))
  .catch((err) => {
    console.error('blad inicjalizacji bazy:', err.message);
    process.exit(1);
  });
