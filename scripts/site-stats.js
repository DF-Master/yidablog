'use strict';

const { execFile } = require('child_process');

const BUSUANZI = 'https://busuanzi.ibruce.info/busuanzi?jsonpCallback=BusuanziCallback';
const SITE_ORIGIN = 'https://jiangyida.top';
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const ALLOWED_ORIGINS = [
  'https://jiangyida.top',
  'https://www.jiangyida.top',
  'http://jiangyida.top',
  'http://www.jiangyida.top',
  'https://yidajiang.top',
  'https://www.yidajiang.top',
  'http://yidajiang.top',
  'http://www.yidajiang.top',
  'http://localhost:4000',
  'http://127.0.0.1:4000'
];
const cacheFile = require('path').join(hexo.base_dir, '.stats-cache.json');
const countCache = {
  pages: Object.create(null)
};

function loadDiskCache() {
  try {
    const raw = require('fs').readFileSync(cacheFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.pages) countCache.pages = parsed.pages;
  } catch (err) {}
}

function saveDiskCache() {
  try {
    require('fs').writeFileSync(cacheFile, JSON.stringify({ pages: countCache.pages }));
  } catch (err) {}
}

loadDiskCache();

function parseJsonp(text) {
  const match = String(text || '').match(/BusuanziCallback\((\{[\s\S]*?\})\)/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch (err) {
    return null;
  }
}

function pageReferer(rawUrl) {
  try {
    const url = new URL(rawUrl, SITE_ORIGIN);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'localhost' || host === '127.0.0.1') {
      return SITE_ORIGIN + url.pathname;
    }
    if (host === 'jiangyida.top' || host === 'yidajiang.top') {
      return 'https://' + host + url.pathname;
    }
    return SITE_ORIGIN + url.pathname;
  } catch (err) {
    return SITE_ORIGIN + '/';
  }
}

function requestBusuanziFetch(referer) {
  return fetch(BUSUANZI, {
    method: 'GET',
    headers: {
      Referer: referer,
      'User-Agent': CHROME_UA
    }
  }).then(async res => {
    const text = await res.text();
    if (!res.ok) {
      const err = new Error('busuanzi HTTP ' + res.status);
      err.status = res.status;
      throw err;
    }
    return text;
  });
}

function requestBusuanziCurl(referer) {
  return new Promise((resolve, reject) => {
    execFile('curl', [
      '-fsSL',
      '--max-time', '12',
      '-A', CHROME_UA,
      '-e', referer,
      BUSUANZI
    ], { timeout: 15000 }, (err, stdout) => {
      if (err) reject(err);
      else resolve(String(stdout || ''));
    });
  });
}

function readCounts(text) {
  const data = parseJsonp(text);
  if (!data || data.site_uv == null || data.page_pv == null) {
    throw new Error('busuanzi empty payload');
  }
  return {
    site_uv: Number(data.site_uv),
    site_pv: Number(data.site_pv),
    page_pv: Number(data.page_pv)
  };
}

async function requestBusuanzi(referer) {
  let text = '';
  try {
    text = await requestBusuanziFetch(referer);
    return readCounts(text);
  } catch (err) {
    text = await requestBusuanziCurl(referer);
    return readCounts(text);
  }
}

async function fetchCounts(referer) {
  let lastError;
  for (let i = 0; i < 8; i += 1) {
    try {
      const data = await requestBusuanzi(referer);
      countCache.pages[referer] = data;
      saveDiskCache();
      return { data, cached: false };
    } catch (err) {
      lastError = err;
      await new Promise(resolve => setTimeout(resolve, 700 * (i + 1)));
    }
  }

  if (countCache.pages[referer]) {
    return { data: countCache.pages[referer], cached: true };
  }

  throw lastError;
}

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

hexo.extend.filter.register('server_middleware', function (app) {
  app.use('/api/site-stats', async function (req, res) {
    setCors(req, res);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'GET' && req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ status: 'error', message: 'method not allowed' }));
      return;
    }

    const queryUrl = new URL(req.url, 'http://localhost').searchParams.get('url');
    const referer = pageReferer(queryUrl || req.headers.referer || SITE_ORIGIN + '/');

    try {
      const result = await fetchCounts(referer);
      res.statusCode = 200;
      res.end(JSON.stringify({
        status: 'success',
        source: 'busuanzi',
        cached: !!result.cached,
        referer,
        data: result.data
      }));
    } catch (err) {
      hexo.log.warn('site-stats proxy failed:', err && err.message);
      res.statusCode = 502;
      res.end(JSON.stringify({ status: 'error', message: 'stats unavailable' }));
    }
  });
}, 1);
