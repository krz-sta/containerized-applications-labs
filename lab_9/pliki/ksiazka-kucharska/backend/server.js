const express = require('express');
const { Pool } = require('pg');
const { createClient } = require('redis');
const { normalizeIngredient, validateRecipe } = require('./validate');

const PORT = Number(process.env.PORT || 3000);
const CACHE_TTL = Number(process.env.CACHE_TTL || 60);

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  database: process.env.DB_NAME || 'przepisy',
  user: process.env.DB_USER || 'kucharz',
  password: process.env.DB_PASSWORD,
  max: 5,
});

const cache = createClient({ url: `redis://${process.env.REDIS_HOST || 'cache'}:6379` });
cache.on('error', (err) => console.error('Redis:', err.message));

// Proste metryki w formacie Prometheus (bez dodatkowych bibliotek)
const metrics = { requests: {}, cacheHits: 0, cacheMisses: 0 };

const app = express();
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  res.on('finish', () => {
    const route = req.route ? req.baseUrl + req.route.path : 'other';
    const key = `${req.method}|${route}|${res.statusCode}`;
    metrics.requests[key] = (metrics.requests[key] || 0) + 1;
  });
  next();
});

async function cached(key, loader) {
  const hit = await cache.get(key);
  if (hit) {
    metrics.cacheHits += 1;
    return { source: 'cache', data: JSON.parse(hit) };
  }
  metrics.cacheMisses += 1;
  const data = await loader();
  await cache.setEx(key, CACHE_TTL, JSON.stringify(data));
  return { source: 'database', data };
}

async function invalidateCache() {
  const keys = await cache.keys('recipes:*');
  if (keys.length) await cache.del(keys);
}

const SELECT = 'SELECT id, title, ingredients, instructions, created_at::text AS created_at FROM recipes';

app.get('/api/recipes', async (req, res, next) => {
  try {
    const { source, data } = await cached('recipes:all', async () =>
      (await pool.query(`${SELECT} ORDER BY created_at DESC, id DESC`)).rows);
    res.json({ source, count: data.length, recipes: data });
  } catch (err) { next(err); }
});

// Zadanie 1: wyszukiwanie przepisów po składniku (?ingredient=jajka)
app.get('/api/recipes/search', async (req, res, next) => {
  try {
    const ingredient = normalizeIngredient(req.query.ingredient || '');
    if (!ingredient) return res.status(400).json({ error: 'podaj parametr ?ingredient=' });
    const { source, data } = await cached(`recipes:search:${ingredient}`, async () =>
      (await pool.query(
        `${SELECT} WHERE EXISTS (SELECT 1 FROM unnest(ingredients) AS i WHERE i ILIKE '%' || $1 || '%')
         ORDER BY title`, [ingredient])).rows);
    res.json({ source, ingredient, count: data.length, recipes: data });
  } catch (err) { next(err); }
});

app.get('/api/recipes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'niepoprawne id' });
    const { rows } = await pool.query(`${SELECT} WHERE id = $1`, [id]);
    if (!rows.length) return res.status(404).json({ error: 'nie ma takiego przepisu' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

app.post('/api/recipes', async (req, res, next) => {
  try {
    const { errors, recipe } = validateRecipe(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const { rows } = await pool.query(
      'INSERT INTO recipes (title, ingredients, instructions) VALUES ($1, $2, $3) RETURNING id',
      [recipe.title, recipe.ingredients, recipe.instructions]);
    await invalidateCache();
    res.status(201).json({ id: rows[0].id, message: 'Przepis dodany' });
  } catch (err) { next(err); }
});

app.delete('/api/recipes/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM recipes WHERE id = $1', [Number(req.params.id)]);
    if (!rowCount) return res.status(404).json({ error: 'nie ma takiego przepisu' });
    await invalidateCache();
    res.status(204).end();
  } catch (err) { next(err); }
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    await cache.ping();
    res.json({ status: 'ok', db: 'ok', cache: 'ok' });
  } catch (err) {
    res.status(503).json({ status: 'error', error: err.message });
  }
});

app.get('/metrics', async (req, res) => {
  const lines = [
    '# HELP przepisy_http_requests_total Liczba obsłużonych żądań HTTP',
    '# TYPE przepisy_http_requests_total counter',
  ];
  for (const [key, value] of Object.entries(metrics.requests)) {
    const [method, route, status] = key.split('|');
    lines.push(`przepisy_http_requests_total{method="${method}",route="${route}",status="${status}"} ${value}`);
  }
  lines.push('# HELP przepisy_cache_hits_total Odpowiedzi z cache Redis', '# TYPE przepisy_cache_hits_total counter',
    `przepisy_cache_hits_total ${metrics.cacheHits}`);
  lines.push('# HELP przepisy_cache_misses_total Odpowiedzi z bazy (brak w cache)', '# TYPE przepisy_cache_misses_total counter',
    `przepisy_cache_misses_total ${metrics.cacheMisses}`);
  try {
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM recipes');
    lines.push('# HELP przepisy_recipes Liczba przepisów w bazie', '# TYPE przepisy_recipes gauge', `przepisy_recipes ${rows[0].n}`);
  } catch (err) { /* baza niedostępna - pomijamy metrykę */ }
  res.type('text/plain; version=0.0.4').send(lines.join('\n') + '\n');
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'błąd serwera' });
});

async function main() {
  await cache.connect();
  const server = app.listen(PORT, () => console.log(`API książki kucharskiej nasłuchuje na porcie ${PORT}`));
  const shutdown = () => {
    console.log('Zamykanie API...');
    server.close(async () => {
      await Promise.allSettled([pool.end(), cache.quit()]);
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => { console.error(err); process.exit(1); });
