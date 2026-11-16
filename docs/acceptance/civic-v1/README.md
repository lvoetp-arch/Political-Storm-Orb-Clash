# 公民徽記 v1 現行驗收

日期：2026-11-16。設計與整合預覽，不表示人工美術或正式發行 Gate 已簽核。

- [正常載入實機](runtime-390.png)：390×844、DPR 2。
- [刻意阻擋六張 SVG 的備援實機](fallback-390.png)：相同路徑的 Canvas 徽記，仍可拖曳交換及折返。
- [六款與灰階檢視](../../../public/assets/orbs/civic-v1/review.html)。
- [五張概念合成展示](../../../public/showcase/index.html)：非實機。
- [完整來源、配色、製作 brief 與重建方式](../../../art/reviews/civic-v1-design.md)。

`npm run test:civic-assets`：六款 canonical SVG 與輸出雜湊、PNG 雜湊、512px 尺寸、透明角落、六種不同輪廓、SVG 與 Canvas 備援遮罩重合度 >98%、各自載入、無舊 atlas 請求、阻擋後的備援、兩種載入模式拖曳與折返、五張展示圖解碼。

`npm test`：12 個測試檔／60 項通過。

`npm run test:e2e`：靜止按住、快速跨格、折返、斜向觸控、放手與超時結算、天降、戰鬥、技能、勝敗重試及高密度畫布。技能前搖的檢查移至截圖前，避免截圖耗時跨過 impact 造成測試競速；遊戲邏輯未改。

`node tests/e2e/chiang.mjs`：真實拖曳西裝→皇冠、HP 與棋盤延續、勝敗、技能、重試、換關與轉向通過。

`node tests/e2e/production.mjs`：正式 build、非整數 DPR、直→橫→直穩定尺寸及可見像素、關卡深連結、音效偏好通過。

`npm run build` 與 `npm run validate:assets` 通過。後者僅驗證既有正式 manifest（0 個 released assets），不代表本輪六款已取得正式發行簽核。

其他 acceptance 檔案屬各自歷史版本；含舊珠子的截圖不作現行展示。
