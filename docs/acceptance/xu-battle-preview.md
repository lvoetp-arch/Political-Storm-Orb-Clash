# 許小心戰鬥畫面／轉珠驗收預覽

本次使用者授權：改善許小心單一戰鬥畫面及完整轉珠結算，推送 GitHub 分支，供 Windows 本機與 HTC U23 Pro／Chrome 驗收。保留角色名稱、既有技能、其他 Boss、原始素材及既有 Gate 紀錄。此工作不代表 P0/P1、美術或發行 Gate 已通過。

## 本機測試

首次取得此分支（先確保本機工作目錄乾淨）：

```powershell
cd "C:\Users\user\Downloads\自己專案\Political-Storm-Orb-Clash"
git fetch origin
git switch --track origin/improve/xu-battle-preview
npm ci
npm run dev -- --host 0.0.0.0
```

已建立本地分支後，改用 `git switch improve/xu-battle-preview` 與 `git pull --ff-only`。電腦使用 Vite 顯示的 Local 網址；同 Wi-Fi 手機使用 Network 網址。Windows 防火牆只需允許私人網路。保持終端機開啟，Ctrl+C 停止。

頂部「表情」按鈕比較待機與出招候選，「新盤」更換 seed，右上角暫停／繼續。AUTO/x2 假按鈕已移除。血條為滿血示意；目前是轉珠練習，未加入傷害、Boss AI、勝敗或完整技能。

## 已修正

- 第一次有效交換開始五秒倒數，按住未移動不計時、不消耗回合。
- 八方向沿途交換；以指標線段穿越格線的實際順序處理稀疏事件，不再朝目標格先走斜線。
- 處理瀏覽器合併事件、快速折返、盤外捕捉、單一手指、取消與失去捕捉。鬆手會先處理最後座標；截止後拒絕額外交換。
- 拖曳中不消除，放手／到時結算一次，結算期間鎖定輸入。落珠與補珠為插值動畫，天降持續累計 Combo。
- 同 seed、同回合、同操作路徑的補珠結果可重現，不再取牆鐘時間作亂數種子。
- 真正暫停／繼續；背景頁籤自動暫停；支援 reduced-motion。
- 移除遮臉對話框與幾何頭像，使用獨立背景及既有參考圖隊伍／珠材質取樣。背景合成與珠圖快取，減少逐幀素材繪製。

## 自動驗證

```powershell
npm run build
npm test
npx playwright install chromium
npm run test:e2e
npm run validate:assets
```

Linux 系統 Chromium 可使用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`。測試會自啟 Vite 5174，結束後關閉自身啟動的伺服器。不要同時執行兩個 E2E runner。

本輪結果：build/typecheck 通過；6 檔 28 單元測試通過（含 30-seed 模擬）；瀏覽器 6 組流程通過：長按／點擊、快速水平折返、真實 touch 斜向／第二指標／取消、消除落補珠再操作、到時單次結算、暫停與雙尺寸截圖。沒有 pageerror 或 HTTP 錯誤。資產 manifest 檢查通過，正式發行資產仍為 0。

截圖由每次 E2E 產生於忽略路徑 `test-results/battle-mobile.png`、`battle-attack.png`、`battle-desktop.png`。畫面快照測試介面僅在 Vite DEV 提供，production build 不提供。

## 美術候選與限制

- `public/draft/scenes/hall.png` 是既有完整品質參考圖，不是獨立場景。本輪隊伍與六種珠以程式裁切取樣供預覽，沒有把整張假 UI 當遊戲。
- `parliament-candidate-v1.png` 為本輪 AI 生成的獨立議場背景，無人物與 UI；`attack-candidate-v1.png` 以既有 `idle.png` 作參考生成單張全身出招差分。生成共 2 張（背景 1、角色 1），未使用另行付費 API。
- 這些檔案只放在 draft；使用者本次授權的開發預覽引用不代表正式批准。正式 manifest、art/approved 及原圖均未改動。來源與 hash 見同目錄 JSON。
- 出招候選的臉部、手勢與身體位置仍有細微變化，alpha 邊緣仍有彩邊；尚不符合無縫表情替換的正式素材驗收，不宣稱已完成表情包。
- 尚無受擊、勝敗差分；未動其他 Boss。角色衣服上既有標誌未修改，正式發行前仍需依專案規範確認。
- 桌面 Chromium 通過不能代表 HTC U23 Pro 的實機 FPS、觸控延遲或 Chrome 工具列適配已通過。沒有宣稱達到 60 FPS。

## 手機人工驗收

1. 比較待機／出招：臉部辨識、人物占比、衣服、手、透明邊緣與背景。記錄可接受及必修之處。
2. 按住五秒不移動，再首次交換：應仍有完整五秒。
3. 快速橫掃、縱掃、斜向、折返及沿盤外移動；珠子應跟手且每格交換。
4. 放手與倒數歸零均只結算一次；天降落珠連續，結算後可再次拖曳。
5. 測試第二根手指、切換頁籤與暫停；不得搶走珠子或重複結算。
6. 記錄卡頓與具體動作，附手機錄影以定位後續問題。
