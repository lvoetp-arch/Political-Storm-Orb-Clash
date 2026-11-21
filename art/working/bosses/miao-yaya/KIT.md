# C007 喵雅雅｜調閱地圖

可玩預覽沿用問世間的圖集加程式特效。玩家可見名稱：喵雅雅。slug：`miao-yaya`。stage：`miao`。C005 不是本角色。

| 層 | 路徑 | 遊戲會載入？ |
|---|---|---|
| 使用者設定表 | `art/references/bosses/miao-yaya/user-boards/` | 否 |
| 生成原檔 | `inquiry-v1.source.jpg`、`stream-v1.source.jpg`、`actions-v1.source.jpg` | 否 |
| 重製紀錄 | `bundle.json`、`prompts-v1.json` | 否 |
| 遊戲預覽圖 | `public/draft/miao-yaya/` | 否；線上讀 WebP |
| 遊戲圖 | `public/assets/game/miao/` | 是 |
| 規格 | `docs/bosses/C007-miao-yaya.md`、`docs/decisions/ADR-013-miao-playable.md` | 否 |

`public/draft/miao-yaya/` 現有：

- `inquiry-v1.png`：第一版質詢半身，紫底未去背。遊戲改讀 `inquiry-v2.png`。
- `inquiry-v2.png`：同一姿勢，綠幕去背後的透明底，選擇頁與戰鬥立繪用這張。
- `stream-v1.png`：第一版直播半身，暗紫底未去背。
- `stream-v2.png`：同一姿勢，綠幕去背後的透明底。
- `actions-v1.png`：1280×720，3 欄 × 3 列。上排黑板、印章、放大鏡；中排西裝待機、西裝微笑、便服待機；下排麥克風、拍手、空白搜尋框。
- `chamber-v1.png`：程式色塊，已不再匯出。
- `chamber-v2.png`：無文字的議場背景，選擇頁與戰鬥共用。

沒有全身稿、獨立表情圖、道具圖、PSD、肩肘骨架。招式字與印章由 `src/ui/miaoPresentation.ts` 畫。放大鏡那格的文件有線條，不要把它當成可讀技能說明。
