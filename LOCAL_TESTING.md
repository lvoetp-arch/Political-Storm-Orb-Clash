# 本地測試與發布規則

2026-11-17 使用者指定：每輪先下載到本地測試，減少 Netlify 部署費用。

- 2026-11-17 後續授權：使用者已確認停止 Netlify 自動部署，允許推送 GitHub 測試分支，方便本地 `git pull`。
- GitHub 同步與 Netlify 發布分開：未明確批准前，不執行 Netlify 部署、不重新啟用自動建置／發布、不合併 main。
- 可建立本地分支／commit、執行 build 與測試、製作 ZIP；不是發布。
- 測試包由 `npm run build` 後執行 `npm run package:local` 製作（產包機需 Node 24+ 與 Python 3）。
- 下載者不必安裝 npm 套件；Node 18+ 即可用附帶的 `START_LOCAL.cmd` 開啟編譯版。
- 手機同 Wi-Fi 測試用 `START_PHONE_WIFI.cmd`。不呼叫外部服務，不上傳測試紀錄。
- 正式發布仍需使用者明確指示；不因 GitHub 同步或本地測試通過，自行合併或部署。

## 首頁／選擇／戰鬥流程更新

在 Windows CMD 更新測試分支並啟動（不重新安裝既有依賴）：

```bat
cd /d "C:\Users\user\Downloads\自己專案\Political-Storm-Orb-Clash"
git switch improve/xu-battle-preview
git pull --ff-only origin improve/xu-battle-preview
npm.cmd run dev -- --host 0.0.0.0
```

開啟終端機列出的網址，以 `/` 進入新首頁；若網址保留 `?stage=...`，仍會相容舊版直接進戰鬥的連結。手機與電腦連同一 Wi-Fi，使用終端機顯示的 Network 網址。若 `git pull` 提示本機修改衝突，先保留修改並回報，不執行強制覆蓋。

本輪難度為測試平衡：一般沿用原值，簡單／困難調整敵方 HP 與傷害；既有組隊欄、轉珠與戰鬥美術保留。主視覺是本地整合候選，無字原圖與 Prompt 保留於 `art/concepts/home/`。完整組隊、最佳成績保存與三首背景曲仍在後續範圍。
