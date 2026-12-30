'use strict';

function withCharset(value) {
  const type = String(value || '');
  if (!type || /charset=/i.test(type)) return type;
  if (/^(application\/(atom|rss|xml)\+xml|application\/xml|text\/xml|text\/html)\b/i.test(type)) {
    return type + '; charset=utf-8';
  }
  return type;
}

function fixSearchXml(xml) {
  return String(xml || '')
    .replace(/<url>\/\/+/g, '<url>/')
    .replace(/href="\/\/+/g, 'href="/');
}

function readRoute(route) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    route.on('data', chunk => chunks.push(Buffer.from(chunk)));
    route.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    route.on('error', reject);
  });
}

// after_generate runs before public files are written, so fix the route itself.
hexo.extend.filter.register('after_generate', function () {
  if (!hexo.route.list().includes('search.xml')) return;
  return readRoute(hexo.route.get('search.xml')).then(xml => {
    hexo.route.set('search.xml', fixSearchXml(xml));
  });
});

hexo.extend.filter.register('server_middleware', function (app) {
  app.use(function (req, res, next) {
    const original = res.setHeader.bind(res);
    res.setHeader = function (name, value) {
      if (String(name).toLowerCase() === 'content-type') {
        value = withCharset(value);
      }
      return original(name, value);
    };
    next();
  });
}, 1);
