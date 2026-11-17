# 紅／粉辨識與滿版選人控制｜本地預覽

日期：2026-11-17（Asia/Taipei）。本輪授權：紅／粉珠顏色分開、人物畫面延伸到最上方、同位置浮動首頁鈕、底部難度與開始鍵更華麗。

## 交付

- 發聲擴音器改暖朱紅，互助照護改明亮冷粉；不改形狀、公民符號、其他四款或盤面／傷害規則。
- SVG、512px PNG、Canvas 備援、隊伍角標與五張現行展示圖同步；配色修訂碼用於 sprite 快取更新。
- 取消選人頁上方獨立白色標題列，人物與場景延伸到頂；首頁按鈕浮於原左上位置。保留無障礙標題，沒有重新加回介紹／標籤。
- 難度鍵採雙層細金邊、珠光與金色選中態；開始鍵採青藍琺瑯、細金框、浮雕高光及立體底緣，維持明亮清爽。
- 原生平順滑動、姓名、難度選擇、開始、離場與返回流程保留。無新圖片生成、無新增角色或額外付費 API；不部署 Netlify、不合併 main。

## 驗證

- 先以舊素材重現紅／粉回歸檢查失敗：54／64px 實測色相間隔約 30.3°–30.6°。
- `npm run test:visual`：通過。新 SVG／PNG／備援約 54.8°–55.1°，粉色區域亮度高於紅色；[原始渲染數據](rendered-color-metrics.json)。色相採中央飽和色區域加權平均，不是 WCAG 對比率或色覺障礙認證。
- `npm run build` 及 `node tests/e2e/visual-polish.mjs --production`：通過。393×780（DPR 2.625）、360×640、780×393 的人物區滿版到頂、首頁鈕、難度與開始皆可見，實際進入小灣灣困難戰鬥後可正常離場／返回首頁。
- `node tests/e2e/opponent-carousel.mjs --production`：通過。真實觸控跟手／吸附／首尾邊界、快速切換、滑鼠／鍵盤、旋轉對齊與減少動態。
- `CIVIC_EVIDENCE_DIR=test-results/visual-polish-civic npm run test:civic-assets`：通過。六款來源／hash、SVG／PNG 透明、強制 SVG 失敗的備援及兩模式實際拖曳／折返、五張展示圖。
- `npm run typecheck`、`npm run test`：通過（77 項）；玩法核心無變更。Linux 瀏覽器命令另加 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium`。
- [製作追溯](../../../art/reviews/civic-v2-palette-separation.json)：另外四款 SVG／PNG 不變；五張展示圖在珠子／角標外的變更像素為 0，保留人物、背景與文字。

## 畫面

- [滿版選人、浮動首頁與控制材質](selector-393.png)
- [實際戰鬥中的新版紅／粉珠](battle-orbs-393.png)

圖片與選人版面為本地整合預覽，仍待使用者 HTC U23 Pro／Chrome 實機確認手感及辨識；不自行宣告正式美術／發行 Gate 通過。
