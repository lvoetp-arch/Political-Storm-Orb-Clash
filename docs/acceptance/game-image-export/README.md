# 遊戲匯出圖｜母版保留

2026-11-21。north-star v1.8：原圖不壓、遊戲另存。`npm run export:game-images` 只寫 `public/assets/game/`。

- 16 張戰鬥／首頁用圖：母版合計約 34MB，匯出 WebP 約 3.2MB。
- 首頁進站顯示載入條，封面就緒或該關圖就緒後關閉。
- 戰鬥只載本關與出戰隊員圖，不再進場就抓三位 Boss 全套原 PNG。
- 正式 `vite build` 不打包 `public/draft/`、`public/showcase/`。

母版 hash 仍在 `art/` 與 `public/draft/`。本輪非正式印刷完稿。
