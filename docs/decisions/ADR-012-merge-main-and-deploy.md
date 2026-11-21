# ADR-012｜五人預覽線併回 main 並部署 Netlify

日期：2026-11-21（Asia/Taipei）。批准人：使用者本輪明確指令「併回 main & 部署」。

## 背景

散落改動已由 PR #20 收到 `improve/xu-battle-preview`：五位可玩預覽、政治轉圈圈品牌、音量／進場音樂、母版保留與遊戲 WebP、進站 loading、連結預覽。PR #4 與 #19 已關閉不合併，避免回退成三人「政壇風暴」線。先前規格凍結「不合併 main、不部署 Netlify」。

## 決策

- 將 `improve/xu-battle-preview` 合併進 `main`，作為 GitHub 預設分支的最新完整狀態。
- 發布目前 Netlify 站 `https://political-storm.netlify.app/`。本輪授權這一次對齊；非正式 P6 美術 Gate。
- 不重開未指定的常駐自動部署。後續額外發布仍須明確指示。
- 產品範圍不變：五人可玩預覽、三人出戰、母版原圖保留、C005 魯彥彥仍僅命名。

此 ADR 細化 north-star v1.13，不另改玩法、技能或角色範圍。
