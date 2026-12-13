const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

// 「/proxy?url=〇〇」へのアクセスを受け付けるエンドポイント
app.get('/proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) {
    return res.status(400).send('URLが指定されていません');
  }

  try {
    // ターゲットのURLからデータを取得
    const response = await fetch(targetUrl, {
      headers: {
        // ブラウザからのアクセスに見せかける
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }

    // HTMLの場合は相対パス（CSS/JS/画像）が壊れないように <base> タグを挿入する
    if (contentType.includes('text/html')) {
      let html = await response.text();
      const baseTag = `<base href="${targetUrl}">`;
      if (html.includes('<head>')) {
        html = html.replace('<head>', `<head>${baseTag}`);
      } else {
        html = baseTag + html;
      }
      return res.send(html);
    }

    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));
