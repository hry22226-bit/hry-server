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

    const contentType = response.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }

    // iframeでの表示をブロックするヘッダー（X-Frame-Optionsなど）を送らないことで表示可能にする
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));

  } catch (error) {
    res.status(500).send('ページの取得に失敗しました: ' + error.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
