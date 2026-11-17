# 公民琉光 v2 視覺驗收

2026-11-17，整合預覽，待使用者評圖。

- [六款新舊並排、54px／64px／灰階](six-designs.png)
- [新版遊戲畫面](runtime-390.png)
- [阻擋六張 SVG 後的備援](fallback-390.png)
- [五張概念展示](showcase-five.png)（歷史人物場景，珠盤換成 v2，非實機）
- [製作方式與來源紀錄](../../../art/reviews/civic-v2-design.md)

`npm run test:civic-assets` 通過：六款 canonical SVG／輸出雜湊、PNG 雜湊、512px 與透明背景、六種不同輪廓、獨立載入、SVG 與 Canvas 遮罩重合度 >98%、強制備援、兩種載入模式的快速交換與折返、五張展示解碼。

`npm test`：64 項通過。`npm run build` 通過。

轉珠、消除、天降、回合、傷害、技能邏輯沒有修改（`src/core` 無差異）。尺寸驗收為瀏覽器手機模擬，不是 HTC 實體機驗收聲明。

`node tests/e2e/production.mjs` 通過：正式 build 素材載入、三人選單與台詞、非整數 DPR、直→橫→直畫布穩定且有可見像素、音效偏好。v2 為靜態 SVG／快取 Canvas，沒有新增持續閃爍或每幀重建材質。
