# 連結預覽圖｜Open Graph

貼遊戲網址到 LINE、Discord、Facebook、iMessage 時，爬蟲讀的是 `index.html` 裡的 `og:image`，不是遊戲 Canvas。本輪補上 1200×630 預覽圖與 Twitter Card；未部署前，公開網址仍不會出現小圖。

- 圖片來源是既有首頁集合主視覺裁切合成，沒有新生成角色圖。
- 本機路徑：`/og-image.png`、`/favicon.png`、`/apple-touch-icon.png`。
- 建置時若有 `VITE_SITE_URL`／Netlify `URL`，會改寫成絕對網址。
- 驗收：`npm run test`（含 `tests/unit/link-preview.test.ts`）；`npm run test:og` 確認開發伺服器會送出 meta 與 PNG。
- 模擬聊天室卡片：[line-card-mock.png](line-card-mock.png)

這不是正式發行美術簽核，也沒有部署 Netlify。GitHub 儲存庫網址的小圖要在 repo Settings → Social preview 另外上傳，程式改不到。
