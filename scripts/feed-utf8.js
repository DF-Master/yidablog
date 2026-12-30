'use strict';

const fs = require('fs');
const path = require('path');

function withCharset(value) {
  const type = String(value || '');
  if (!type || /charset=/i.test(type)) return type;
  if (/^(application\/(atom|rss|xml)\+xml|application\/xml|text\/xml|text\/html)\b/i.test(type)) {
    return type + '; charset=utf-8';
  }
  return type;
}

function polishGeneratedFiles() {
  const atomPath = path.join(hexo.public_dir, 'atom.xml');
  if (fs.existsSync(atomPath)) {
    let xml = fs.readFileSync(atomPath, 'utf8');
    if (!xml.includes('xml-stylesheet')) {
      xml = xml.replace(
        /<\?xml[^?]*\?>/,
        match => match + '\n<?xml-stylesheet type="text/xsl" href="/atom.xsl"?>'
      );
      fs.writeFileSync(atomPath, xml);
    }
    hexo.route.set('atom.xml', xml);
  }

  const searchPath = path.join(hexo.public_dir, 'search.xml');
  if (fs.existsSync(searchPath)) {
    let xml = fs.readFileSync(searchPath, 'utf8');
    xml = xml.replace(/<url>\/\/(\d{4}\/)/g, '<url>/$1');
    xml = xml.replace(/href="\/\/(\d{4}\/)/g, 'href="/$1');
    fs.writeFileSync(searchPath, xml);
    hexo.route.set('search.xml', xml);
  }
}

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

hexo.on('generateAfter', polishGeneratedFiles);
hexo.extend.filter.register('after_generate', polishGeneratedFiles);
