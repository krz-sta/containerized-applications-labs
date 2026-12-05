// Lista zakupów - proste API REST (dane trzymane w pamięci)
const express = require('express');
const os = require('os');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
let items = [];
let nextId = 1;

app.get('/', (req, res) => {
  res.send('Lista zakupów - API: GET/POST /api/items, DELETE /api/items/:id, GET /health\n');
});

app.get('/api/items', (req, res) => {
  res.json(items);
});

app.post('/api/items', (req, res) => {
  const name = (req.body && req.body.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'pole name jest wymagane' });
  }
  const qty = Number.parseInt(req.body.qty, 10) || 1;
  const item = { id: nextId++, name, qty };
  items.push(item);
  res.status(201).json(item);
});

app.delete('/api/items/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const before = items.length;
  items = items.filter((i) => i.id !== id);
  if (items.length === before) {
    return res.status(404).json({ error: 'nie ma takiej pozycji' });
  }
  res.status(204).end();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', host: os.hostname(), items: items.length });
});

app.listen(PORT, () => console.log(`lista-zakupow nasluchuje na porcie ${PORT}`));
