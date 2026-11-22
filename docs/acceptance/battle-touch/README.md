# 三人欄對齊、技能長按與暫停續玩（2026-11-18）

使用者四項要求：隊員列對滿下方珠盤；可用技能人物框發光閃爍；長按小框看技能、不再切說明分頁。2026-11-22 暫停改為「繼續遊戲」與「回到選單」兩個按鈕。

## 實作

- `battleTeamLayout.ts` 共用三卡 x8–382、間距 8、y328／高67（390×844 邏輯座標），Canvas 卡框與 DOM 技能觸控區共用尺寸。按鈕內距、邊框、字級及標籤背景隨畫布縮放，橫式不壓到血條。
- 真正可施放（冷卻完成、有目標、無演出鎖）的人物整圈框金光緩閃，約 1.25 秒一循環；冷卻、無目標、拖珠、演出及暫停時停止。減少動態模式保留穩定金框。
- 短按人物卡直接施放。長按 450ms 只看非模態 tooltip；放開關閉、不施放。移動超過 12px、pointercancel、次要指標、視窗失焦／旋轉都不能誤放技能。按住說明不暫停、不啟動轉珠時限；Enter／Space 施放，F1 查看，Escape 關閉。
- 暫停時顯示「繼續遊戲」與「回到選單」。點技能或珠盤不會繼續，也不會施放或拖珠。繼續才恢復；回到選單結束本場。紀錄與離場對話仍保留原本暫停語意，鍵盤也能操作。
- 清理手勢計時器、pointer capture、全域失焦監聽及提示 DOM。未改技能核心效果／數值／冷卻、轉珠、敵方行動、造型或源圖；沒有新生圖與付費 API。

## 實際結果

- `npm test`：118 項／19 檔通過。
- `npm run typecheck`、`npm run build`、`npm run validate:assets`、`git diff --check`：通過；0 released assets。
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:touch`：通過。
- 同腳本 `--production`：通過。真實滑鼠與 CDP 觸控長按、二指、取消、短按／連點防重；tooltip 不開 dialog、不改回合與事件，放開不施放；第一個恢復觸碰不拖珠／放技能；鍵盤與 F1；可用動畫及減少動態；360×640／390×844、橫式及桌面對齊／提示框界限。
- `npm run test:skills`（系統 Chromium）：通過實際減傷／回血／改珠／清異常、技能紀錄、重複短按、冷卻與重試。舊測試改用長按提示與短按施放，移除舊確認分頁的操作假設。
- `npm run test:feedback`（系統 Chromium）：通過來源／預告、讀紀錄暫停與返回。原「暫停時開紀錄」案例改以鍵盤 Enter 開啟，保留其暫停狀態驗證；指標第一次點擊現在應只續玩。

[對齊珠盤的三人欄](aligned-party.png) · [長按小提示](long-press.png) · [暫停提示](paused.png)

Chromium 模擬不取代 HTC U23 Pro 真機手感驗收。不部署 Netlify、不合併 main、不宣告正式美術／發行 Gate 通過。

- `npm run test:flow`（系統 Chromium）：通過三位對手 × 三難度、實際勝敗／重試、離場與取消、暫停時鍵盤開離場對話、舊 RAF／音訊清理；無瀏覽器或 HTTP 錯誤。
