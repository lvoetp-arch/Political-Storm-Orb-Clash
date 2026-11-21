# ADR-015｜公開索引

日期：2026-11-21。批准人：使用者本輪指示，對 `https://political-storm.netlify.app/`「設定公開索引」。

## 背景

該站已公開可玩，首頁有標題、描述與連結預覽圖，但沒有 `robots.txt`、sitemap 或 canonical。展示頁、草稿與符石評圖不是玩家入口。

## 決策

- 搜尋引擎可以索引並跟隨遊戲首頁 `https://political-storm.netlify.app/`。
- `public/robots.txt` 允許全站抓取，並排除 `/showcase/`、`/draft/`、`/assets/orbs/civic-v1/review.html`、`/assets/orbs/civic-v2/review.html`。
- `public/sitemap.xml` 只列出遊戲首頁。
- 首頁使用 `index, follow`、canonical、`og:url`，以及與首頁文案相同的可見標題與說明。
- 這不是 P6 美術 Gate，也不重開 Netlify 常駐自動部署。索引檔要出現在線上站，仍須一次明確的發布。

此 ADR 細化 north-star v1.16，不改玩法、技能或角色範圍。韓小魚仍是 north-star v1.15／ADR-014。
