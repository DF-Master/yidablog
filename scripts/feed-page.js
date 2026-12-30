'use strict';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

hexo.extend.generator.register('readable-feed', function (locals) {
  const posts = locals.posts.sort('-date').toArray();
  const items = posts.map(post => {
    const date = post.date ? post.date.format('YYYY-MM-DD') : '';
    const url = '/' + String(post.path || '').replace(/^\/+/, '');
    return `<article><h2><a href="${escapeHtml(url)}">${escapeHtml(post.title)}</a></h2><time>${escapeHtml(date)}</time></article>`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>订阅 · ${escapeHtml(hexo.config.title)}</title>
  <link rel="alternate" type="application/atom+xml" title="${escapeHtml(hexo.config.title)}" href="/atom.xml">
  <style>
    body { margin: 0; background: #f7f4ef; color: #2a2724; font: 16px/1.7 "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; }
    main { max-width: 42rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    h1 { margin: 0 0 .4rem; font-size: 1.8rem; }
    p { color: #6f675f; }
    a { color: #3d3833; }
    article { padding: 1rem 0; border-top: 1px solid rgba(90,78,66,.16); }
    h2 { margin: 0 0 .3rem; font-size: 1.1rem; }
    h2 a { text-decoration: none; color: #2a2724; }
    time { color: #8d847a; font-size: .9rem; }
  </style>
</head>
<body>
  <main>
    <h1>订阅</h1>
    <p>阅读器请使用 <a href="/atom.xml">/atom.xml</a>。</p>
    ${items}
  </main>
</body>
</html>`;

  return {
    path: 'feed/index.html',
    data: html
  };
});
