# 本地測試與發布規則

2026-11-17 使用者指定：每輪先下載到本地測試，減少 Netlify 部署費用。

- 2026-11-17 後續授權：使用者已確認停止 Netlify 自動部署，允許推送 GitHub 測試分支，方便本地 `git pull`。
- GitHub 同步與 Netlify 發布分開：未明確批准前，不執行 Netlify 部署、不重新啟用自動建置／發布、不合併 main。
- 可建立本地分支／commit、執行 build 與測試、製作 ZIP；不是發布。
- 測試包由 `npm run build` 後執行 `npm run package:local` 製作（產包機需 Node 24+ 與 Python 3）。
- 下載者不必安裝 npm 套件；Node 18+ 即可用附帶的 `START_LOCAL.cmd` 開啟編譯版。
- 手機同 Wi-Fi 測試用 `START_PHONE_WIFI.cmd`。不呼叫外部服務，不上傳測試紀錄。
- 正式發布仍需使用者明確指示；不因 GitHub 同步或本地測試通過，自行合併或部署。
