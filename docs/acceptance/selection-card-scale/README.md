# 立院小洋洋僅選隊卡縮小取樣（2026-11-18）

使用者更正：只要縮小選隊卡的人物取樣，不要連關卡主檔一起改。

本輪僅 knowledge 造型的選隊卡採原圖完整取樣，使用 contain 與 94% 顯示比例；不再用共用裁切加上往上推的方式。讓髮型、臉部、肩膀自然進入卡面，維持源圖比例。`playerPortraitLayer` 的 roster 參數只在角色卡使用，出戰席走原預設；共用 portraitReady／playerPortrait、playerRoster 裁切、戰鬥繪製、關卡源圖皆未改。

`test:legislator-portrait` 已更新：核對選隊卡取樣來自完整正方形源圖，嘴部在文字標籤上方；手機、663px 寬與橫式通過。額外逐像素比對出戰席的 Canvas PNG 與原共用頭像，確認不跟著選隊卡取樣改動。

[修正卡面](card.png)

本輪沒有重新生圖、沒有付費 API；不部署 Netlify、不合併 main。以前一輪卡面下沉修正為歷史紀錄，本次指示優先。
