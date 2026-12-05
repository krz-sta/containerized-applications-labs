const http = require('http');
const { MongoClient } = require('mongodb');
const url = process.env.MONGO_URL || 'mongodb://mongo:27017';
const server = http.createServer(async (req, res) => {
  try {
    const c = await MongoClient.connect(url);
    const n = await c.db().admin().command({ ping: 1 });
    await c.close();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mongo: n }));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: String(e) }));
  }
});
server.listen(3000, () => console.log('api on 3000'));
