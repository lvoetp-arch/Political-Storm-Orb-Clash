政壇風暴－本地測試包（不會部署 Netlify）

1. 將整個 ZIP 解壓到任意新資料夾，不要放進原專案覆蓋檔案。
2. 電腦已安裝 Node.js 18 以上時，雙擊 START_LOCAL.cmd。
3. Chrome 打開 http://127.0.0.1:4173/?stage=shen
4. 測完關閉命令視窗即可。不要直接雙擊 game/index.html。

不用 npm ci、不用 npm install、不用改 PowerShell 執行原則。
本包是編譯好的遊戲，不含 node_modules，也不會呼叫 Netlify 或 GitHub。

手機測試：電腦與手機連同一個 Wi-Fi，改開 START_PHONE_WIFI.cmd。
視窗會印出手機用網址（如 http://192.168.x.x:4173/?stage=shen）。
若 Windows 詢問防火牆，僅在信任的私人網路允許 Node.js。

本輪：小洋洋兩階段。
第一階段：立院西裝、論述／A+ 反擊／英文遮蔽。
擊敗後：不結算勝利，保留棋盤和目前 HP，清除狀態，進入第二階段。
第二階段：現有便服／群眾廣場背景，保留台北大洋流新特效。
第二階段也擊敗才通關；任一階段失敗，重試從立院階段開始。
上方仍可選小心心／小灣灣／小洋洋。
