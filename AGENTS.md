# AGENTS.md — Political Storm: Orb Clash
**政壇風暴：轉珠攻防戰｜P0 v1.1｜2026-11-12**

## 每次工作開始前
讀取本文件、`docs/north-star.md`、`docs/art-bible.md`、`docs/asset-pipeline.md` 和當前任務卡；先檢查工作樹與 Git 分支。回報目標、影響範圍、具體步驟、測試與風險。若證據不足，標註 BLOCKED，不得自行聲稱完成。

## 不可變條款
- 2D 手機優先 9:16 網頁遊戲；6×5 轉珠盤、六類符石（火水木光暗心）、五人隊伍、單人 PvE。
- **統一 B2-R 畫風、UI、轉珠邏輯；不統一人物姿勢、表情、場景、政治梗和技能演出。**
- 角色外貌與肢體動作須對應有來源的真人照片；不可跨角色複用另一人物專屬黑影、指人手勢或構圖。
- 真正可互動的 UI / 盤面必須由程式實作，禁止用整張 AI mockup 假裝遊戲完成。
- MVP 僅三位 Boss（徐巧芯、蔣萬安、沈伯洋）各一時期版，2–3 種技能；禁止未經批准增加抽卡、多人、3D 或後端帳號。
- 未經人工核准及來源權利清理的圖片不能發行；未證實的政治指控不能寫成事實。

## 技術基線（P0 Gate 確認後鎖定）
TypeScript strict + Vite + Phaser 3；核心棋盤、回合、傷害與 RNG 以純 TS 實作，與 Phaser 場景解耦；內容以 JSON + schema 驗證；注入 seed 使關卡可重播。單元與整合測試 Vitest，E2E 用 Playwright。使用 localStorage 保存單人進度。靜態網站部署。**這些是待實作決策，不表示已安裝或測試。**

## 實作與驗收規則
- 先寫規格與可重現測試，再落實程式及截圖證據；不得替換已核准素材。
- 手機操作與桌面滑鼠皆需測試；珠盤顏色之外須以形狀/符號輔助；提供 reduced-motion 和靜音。
- 每個 PR 至少附：Gate、變更清單、實測命令與 log、手機/桌面截圖、資產 ID 和審核紀錄、已知缺陷。
- 禁止跳 Gate：P0 文件／素材規格 → P1 棋盤 → P2 戰鬥閉環 → P3 首位精緻 Boss → P4 三位 Boss → P5 測試打磨 → P6 公開部署 → P7 多時期擴充。
- 碰到姿勢無參考圖、授權不明、政治內容風險、審核未通過或成本超標時停止該部分，提出替代方案等待核准。
- 預計提供 scripts：`npm run dev`、`build`、`typecheck`、`lint`、`test`、`test:e2e`、`validate:assets`；**目前未建立**。

## 建議資料夾
```text
src/core/{board,battle,rng}/
src/content/{characters,variants,skills,stages,dialogue}/
src/scenes/ src/ui/ src/effects/
public/assets/{characters,backgrounds,ui,orbs,audio}/
docs/{north-star.md,art-bible.md,asset-pipeline.md,acceptance/,decisions/}
art-production/{00_style_master,01_prompt_library,02_character_registry,03_reference_sources,04_generations,05_approved_assets,06_game_exports,07_asset_registry}/
tests/{unit,integration,e2e,performance}/
```
