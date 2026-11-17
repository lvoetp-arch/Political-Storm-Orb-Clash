# 本地測試與發布規則

2026-11-17 使用者指定：每輪先下載到本地測試，減少 Netlify 部署費用。

- 未取得明確「可以發到 Netlify」指示前，不部署、不 git push 任何遠端分支。
- 可建立本地分支／commit、執行 build 與測試、製作 ZIP；不是發布。
- 測試包由 `npm run build` 後執行 `npm run package:local` 製作（產包機需 Node 24+ 與 Python 3）。
- 下載者不必安裝 npm 套件；Node 18+ 即可用附帶的 `START_LOCAL.cmd` 開啟編譯版。
- 手機同 Wi-Fi 測試用 `START_PHONE_WIFI.cmd`。不呼叫外部服務，不上傳測試紀錄。
- 正式發布仍需使用者明確指示；不因本地測試通過自行推送、合併或部署。
