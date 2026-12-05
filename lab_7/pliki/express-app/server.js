const express = require('express');
const os = require('os');
const app = express();

app.get('/', (req, res) => {
    res.json({
        message: 'Hello from Express in Docker!',
        hostname: os.hostname(),
        platform: os.platform(),
        uptime: process.uptime()
    });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(3000, () => console.log('Server running on port 3000'));
