<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:atom="http://www.w3.org/2005/Atom"
  exclude-result-prefixes="atom">
  <xsl:output method="html" encoding="utf-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="zh-CN">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="atom:feed/atom:title"/> · 订阅</title>
        <style>
          body { margin: 0; background: #f7f4ef; color: #2a2724; font: 16px/1.7 "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; }
          main { max-width: 42rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
          h1 { margin: 0 0 .4rem; font-size: 1.8rem; font-weight: 650; }
          p.lead { margin: 0 0 2rem; color: #6f675f; }
          article { padding: 1.1rem 0; border-top: 1px solid rgba(90,78,66,.16); }
          h2 { margin: 0 0 .35rem; font-size: 1.15rem; font-weight: 650; }
          h2 a { color: #2a2724; text-decoration: none; }
          h2 a:hover { text-decoration: underline; }
          time { color: #8d847a; font-size: .9rem; }
          .summary { margin: .55rem 0 0; color: #4f4842; }
        </style>
      </head>
      <body>
        <main>
          <h1><xsl:value-of select="atom:feed/atom:title"/></h1>
          <p class="lead">订阅源。可用阅读器订阅 <a href="/atom.xml">/atom.xml</a>。</p>
          <xsl:for-each select="atom:feed/atom:entry">
            <article>
              <h2>
                <a>
                  <xsl:attribute name="href"><xsl:value-of select="atom:link/@href"/></xsl:attribute>
                  <xsl:value-of select="atom:title"/>
                </a>
              </h2>
              <time><xsl:value-of select="substring(atom:published, 1, 10)"/></time>
            </article>
          </xsl:for-each>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
