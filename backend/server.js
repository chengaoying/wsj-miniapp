const express = require('express');
const RSSParser = require('rss-parser');
const cors = require('cors');
const NodeCache = require('node-cache');
const got = require('got');
const cheerio = require('cheerio');

const app = express();
const parser = new RSSParser();
const cache = new NodeCache({ stdTTL: 60 }); // 缓存 60 秒，按需调整

app.use(cors());
app.use(express.json());

// 示例：WSJ 世界新闻 RSS (请在合法授权下使用或替换为授权 API)
// 注意：很多 WSJ 内容是付费墙，article 内容可能无法完整抓取
const WSJ_RSS_URL = 'https://www.wsj.com/xml/rss/3_7085.xml'; // 示例：Markets?（仅示例）

// 获取新闻列表（从 RSS）
app.get('/news', async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const pageSize = parseInt(req.query.pageSize || '20', 10);
  const cacheKey = `news:${page}:${pageSize}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ok: true, source: 'cache', data: cached });

  try {
    const feed = await parser.parseURL(WSJ_RSS_URL);
    const items = feed.items || [];
    // 基本分页
    const start = (page - 1) * pageSize;
    const pageItems = items.slice(start, start + pageSize).map(it => ({
      title: it.title,
      link: it.link,
      pubDate: it.pubDate,
      author: it.creator || it.author,
      snippet: it.contentSnippet || '',
      id: encodeURIComponent(it.link)
    }));
    cache.set(cacheKey, pageItems);
    res.json({ ok: true, source: 'rss', data: pageItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'fetch_failed', detail: err.message });
  }
});

// 获取文章详情（简单抓取正文示例）
// WARNING: 可能被付费墙拦截，且抓取页面可能违反 WSJ ToS，请在合法授权下使用
app.get('/article', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ ok: false, error: 'no_url' });

  const cacheKey = `article:${url}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ok: true, source: 'cache', data: cached });

  try {
    const resp = await got(url, { timeout: 10000, headers: { 'user-agent': 'news-proxy/1.0' } });
    const $ = cheerio.load(resp.body);

    // 简单策略：取文章常见容器
    let articleHtml = '';
    const selectors = [
      'article',
      '.article-body',
      '.wsj-article-body',
      '.articleContent',
      '#articleText'
    ];
    for (const sel of selectors) {
      if ($(sel).length) {
        articleHtml = $(sel).html();
        break;
      }
    }
    if (!articleHtml) {
      // fallback: 使用 body 的文本片段
      articleHtml = $('body').html().slice(0, 20000);
    }
    const result = {
      title: $('title').first().text(),
      html: articleHtml
    };
    cache.set(cacheKey, result, 60 * 5); // 5 分钟缓存
    res.json({ ok: true, source: 'scrape', data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'fetch_article_failed', detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`News proxy server running on ${PORT}`);
});
