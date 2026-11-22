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

- `inquiry-v1.png`：第一版質詢半身，紫底未去背。
- `inquiry-v2.png`：綠幕去背。遊戲改讀 `inquiry-v3.png`，只修掉邊緣黑邊。
- `stream-v1.png`：第一版直播半身，暗紫底未去背。
- `stream-v2.png`：綠幕去背。遊戲改讀 `stream-v3.png`，只修掉邊緣黑邊。石虎球仍在原圖下緣。
- `actions-v1.png`：1280×720、3×3、不透明紫底。遊戲不再匯出。
- `actions-v2.png`：864×1152、3×4、透明底。數學、退件、標價、填空、質詢勝敗、35 分鐘、石虎、掌聲、搜尋、直播勝敗各一格。
- `props-v1.png`：1024×1024、3×3、透明底。空白卡、印章、標價、計時器、石虎球、搜尋框、掌聲、音波、放大鏡。短字由程式畫上。
- `chamber-v1.png`：程式色塊，已不再匯出。
- `chamber-v2.png`：無文字議場。第一階段與選擇頁用這張，戰鬥以封面裁切，不拉成 390×325。
- `stream-room-v1.png`：無文字的深夜直播間。第二階段戰鬥與直播隊友卡用這張。

沒有全身稿、獨立表情圖集、PSD、肩肘骨架。表情畫在動作格上。招式短字由 `src/ui/miaoPresentation.ts` 畫在道具上。正式美術仍未簽核。
