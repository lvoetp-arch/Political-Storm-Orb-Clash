政壇風暴－本地測試包（不會部署 Netlify）

1. 將整個 ZIP 解壓到任意新資料夾，不要放進原專案覆蓋檔案。
2. 電腦已安裝 Node.js 18 以上時，雙擊 START_LOCAL.cmd。
3. Chrome 打開 http://127.0.0.1:4173/?stage=han&difficulty=easy
4. 測完關閉命令視窗即可。不要直接雙擊 game/index.html。

不用 npm ci、不用 npm install、不用改 PowerShell 執行原則。
本包是編譯好的遊戲，不含 node_modules，也不會呼叫 Netlify 或 GitHub。

手機測試：電腦與手機連同一個 Wi-Fi，改開 START_PHONE_WIFI.cmd。
視窗會印出手機用網址（如 http://192.168.x.x:4173/?stage=shen）。
若 Windows 詢問防火牆，僅在信任的私人網路允許 Node.js。

本輪：暫停改成兩個按鈕。
戰鬥中按右上角暫停後，畫面中間是「繼續遊戲」和「回到選單」。
點珠盤或技能不會順便繼續。繼續遊戲留在這一場；回到選單結束本場，回到選擇對手。
建議先開 http://127.0.0.1:4173/?stage=han&difficulty=easy 看韓小魚。
