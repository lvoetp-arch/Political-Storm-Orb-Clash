# 聲音入口：正式建置驗證

2026-11-18：使用者提供 main 已合併、Netlify Production commit 3f151e7 成功但首頁缺入口的截圖。

已確認 main 包含功能；原版在本地 vite preview 也可顯示，無法直接讀線上站台，尚未定位線上缺入口的根因，不能斷言是快取或部署錯分支。

變更：取消首頁 microtask 延遲掛載，改為首頁標頭內容建立後立即掛載，位置從 viewport fixed 改為標頭 absolute；取代原 ORB CLASH 字樣位置。保留所有音量／靜音／儲存邏輯，不改遊戲和部署。

驗證：npm run build && npm run test:audio-production。對 dist 正式建置在 390×844、384×704、844×390、DPR2 觸控測試：入口可見且在 viewport、可觸碰、音樂／音效音量獨立保存、靜音保存、重新整理與回首頁只留一個入口、無 pageerror。不是只測開發模式。截圖 mobile.png 為 384×704 正式建置。

僅推 GitHub 測試分支，不合併 main 或觸發 Netlify 發布；不能宣稱使用者目前線上版本已修好。

## 建置追蹤與首頁快取

- 每次 build 輸出 build-info.json（實際來源 commit、建置時間、JS 檔名）；index.html 加 app-revision meta；聲音設定內顯示同一版號。
- public/_headers 隨 build 複製，Netlify 首頁／index.html 設定 no-cache、must-revalidate，版本 JSON 設 no-store。這是預防舊入口及診斷措施，未證明本次原因就是快取。
- 正式建置測試另外核對版本 JSON 與 Git commit 相同，聲音面板可見同版號、產物包含 headers；三種觸控尺寸通過。
- 公開網址讀取在目前環境持續回傳 403，無法驗證線上真實 bundle。未將本地通過宣稱為線上已解決。
