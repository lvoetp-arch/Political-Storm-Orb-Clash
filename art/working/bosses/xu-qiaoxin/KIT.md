# C001 小心心｜調閱地圖

歷史拆件**維持原位**，不要搬去對齊四層。Agent 用這份找檔，不要重新整理。

| 層 | 現況路徑 | 說明 |
|---|---|---|
| 你給的原圖／風格基準 | `art/references/bosses/xu-qiaoxin/xuxiaoxin_green_assets_3x/`、`art/references/style/` | 含綠幕拆件與 B2-R 品質基準圖；舊名「許小心」不是玩家可見名稱 |
| 重製／拆件 | `art/working/bosses/xu-qiaoxin/green-key/`、`C001-A1-fullbody-transparent.png` | 早期去背與全身 |
| 遊戲預覽 | `public/draft/xu-qiaoxin/` | idle／face／attack 候選 |
| 審核母圖 | `art/approved/bosses/xu-qiaoxin/` | 三張表情母圖；不等於 released |
| 規格 | `src/content/characterNames.ts`、戰鬥台詞在 `src/ui/battlePresentation.ts` | 尚無獨立 `docs/bosses/C001-*.md` |

玩家可見名稱：小心心。slug：`xu-qiaoxin`。不要改資料夾名。

## 對戰預覽（2026-11-20）

選角、首頁與隊友頭像仍用 `art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png`，不要換。

對戰立繪只讀 `public/draft/xu-qiaoxin/actions-v1.png`（3×2：中指追擊、衛生紙、蜜獾、直笛、空戰、勝利）與 `props-v1.png`（蜜獾、直笛、衛生紙、麥克風、白紙、小火花）。待機與普攻是伸向鏡頭的中指，選角圖不要改成這個姿勢。腳本仍是普攻、護盾、障礙、縮時；強化普攻顯示為空戰突襲。畫面不要放大第 6 格火花，也不要加國旗。
