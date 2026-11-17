# 小洋洋兩階段：僅本地下載測試

2026-11-17（Asia/Taipei）。依使用者最新指示：不部署 Netlify、不 git push 遠端；每輪先提供本地可下載測試包。本輪工作在本地分支 `local/shen-two-phase-20261117`，未發布。

## 實際內容

- [第一階段：立院西裝](legislature.png)。獨立西裝人物與議事廳背景，HP 600,000，普攻 18,000，搭配 A+ 反擊及英文遮蔽。
- [轉階](transition.png)。第一階段擊敗不結算勝利，暫停可凍結轉階。保留盤面、當前 HP、回合與累計數據；清除反擊／英文／護盾等狀態，不額外回復 HP。
- [第二階段：便服群眾](rally.png)。沿用原先便服人物與群眾廣場背景，HP 750,000，普攻 22,000；保留台北大洋流 v2 及 42,000 傷害、命中才重排 30 珠。
- 第二階段擊敗才勝利；任一階段敗北後重試都從立院階段開始。
- 三人選單、公民琉光 v2、八方向拖曳與消除核心保持原樣。

總 Boss HP 仍為 1,350,000。數值為原型測試分配，待本地試玩反饋。

## 本地包

`npm run build` → `npm run package:local` 產生 `/workspace/downloads/PoliticalStorm-shen-two-phase-20261117.zip` 與 SHA-256 檔。產包機需 Node 24+／Python 3；下載者只需 Node 18+。

ZIP 包含編譯版、Node 內建模組 HTTP 伺服器及兩個 Windows 啟動檔，無 npm 套件安裝需求。排除大型公開概念展示圖，遊戲素材齊全。請完整解壓，雙擊 `START_LOCAL.cmd`，Chrome 開 `http://127.0.0.1:4173/?stage=shen`。手機同 Wi-Fi 用 `START_PHONE_WIFI.cmd`，視窗會印出可用 IP 網址。

[ZIP 解壓後的實際瀏覽器畫面](extracted-package.png)。此圖為 Linux Chromium 模擬手機，不宣稱已在 Windows 或 HTC 實體機測試。

## 驗證結果

- `npm test`：14 個檔案／66 項通過，含本地伺服器 MIME、禁止目錄穿越、禁止 POST、HEAD／缺檔行為。
- `npm run build`：通過。
- `npm run test:shen`：真實拖曳通關兩階段、第一階段無提前勝利、轉階暫停、HP／盤面延續、狀態清除、A+／英文／大洋流、兩階段敗北及重試／換人通過。
- `node tests/e2e/production.mjs`：正式 build、三人選單、經典台詞及手機直橫向通過。
- `node tests/e2e/local-package.mjs`：實際解壓 ZIP、以附帶 Node 伺服器執行，無 npm 依賴，真實拖曳與三人選單正常，SVG MIME 正確，沒有外部網路請求。
- `src/core/board` 無差異；小灣灣兩階段的回復機制保持原樣。

新增美術 prompt／來源／hash：`art/reviews/C003-legislature-to-rally-local-v001.json`。兩張為整合候選，待使用者評圖，未取得正式美術 Gate 簽核。沒有推送 GitHub 或部署 Netlify。
