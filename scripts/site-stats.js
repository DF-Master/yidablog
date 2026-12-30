'use strict';

const UPSTREAM = 'https://events.vercount.one/api/v2/log';

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

hexo.extend.filter.register('server_middleware', function (app) {
  app.use('/api/site-stats', async function (req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ status: 'error', message: 'method not allowed' }));
      return;
    }

    try {
      const body = await readBody(req);
      const upstream = await fetch(UPSTREAM, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body || '{}'
      });
      const text = await upstream.text();
      res.statusCode = upstream.status;
      res.end(text);
    } catch (err) {
      hexo.log.warn('site-stats proxy failed:', err && err.message);
      res.statusCode = 502;
      res.end(JSON.stringify({ status: 'error', message: 'stats unavailable' }));
    }
  });
}, 1);
