# 敵人預告與傷害來源｜項目 5／6 本地初版

日期：2026-11-17（Asia/Taipei）。授權：使用者「Ok go」執行敵人預告與傷害來源。只同步 GitHub 測試分支，不部署 Netlify、不合併 main；項目 9 的結算主要受傷來源統計尚未實作。

## 本輪改動

- 底部保留原金框／人物，改以多行顯示招式、發動時機、傷害／效果與目前警告；前搖顯示正在發動的招式，命中後顯示本次實際結果。
- 蓄力、A+ 受擊反擊、英文遮蔽、轉珠縮時、五色循環換色與原珠洗牌分開說明。敵人死亡／轉場不預告不存在的攻擊。
- 預告與結算共用 `enemyDamageValue`／`counterDamageValue`，原數值及所有時機不變。未重寫盤面、出招順序、難度或勝敗判定。
- 浮字及事件資料區分我方攻擊、敵普攻／技能／反擊、心珠／轉場回血、敵方回血；使用已扣除溢傷／溢補的實際數字，滿血回血顯示 +0，A+ 啟動不誤記扣血。
- 戰鬥中可按底部「戰況紀錄」，勝敗後入口在左上。視窗暫停閱讀，關閉還原原先暫停狀態；瀏覽器返回先關閉視窗。本場資料跨階段保留，顯示最近 40 筆；重試或換人建立新場清空。
- 底部資訊使用獨立小畫布快取，事件只在結算／反擊／命中／轉場加入，不依繪圖次數累加；離場清理視窗及快取。

## 實際測試結果

| 命令 | 結果 |
|---|---|
| `npm run typecheck`、`npm run build` | 通過 |
| `npm run test` | 96 項通過（原 77＋本輪 19），包含三人三難度預告、前搖／命中、致命傷害、治療上限、反擊及轉場回血 |
| `npm run test:feedback` | 通過；實際拖珠玩到護盾、障礙、警報、A+、心珠回血、英文遮蔽與失敗。檢查預告不跳招、來源數字、HP 守恆、暫停不重複、勝敗可讀、重試清空、瀏覽器返回及尺寸 |
| `node tests/e2e/combat-feedback.mjs --production` | 通過；無 dev snapshot 的建置版可讀普攻來源，閱讀凍結畫面、關閉繼續，新人物場次紀錄為空 |
| `npm run test:e2e` | 通過；首次交換才計時、快速劃過／折返／斜向、放手／逾時解消、技能／障礙／縮時、暫停、敗北／重試及高密度畫布 |

此環境的瀏覽器命令使用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium`。viewport：390×844（DPR 2）、360×640、844×390；無瀏覽器或 HTTP 錯誤。尚需使用者 HTC U23 Pro／Chrome 本地驗收，不能用 Chromium 模擬替代實機通過聲明。

## 證據

- [開場預告](opening-forecast.png)
- [障礙技能的下一招警告](shock-warning.png)
- [蓄力後警報傷害與時機](charged-alarm-warning.png)
- [普通攻擊來源與實際扣血](ordinary-damage-report.png)
- [敵回血／技能傷害分開](enemy-heal-and-skill.png)
- [心珠回血與 A+ 反擊分開](heart-heal-and-counter.png)
- [敗北後仍可查閱來源](terminal-sources.png)
- [實際對戰觀測事件 JSON](observed-events.json)

沒有生成新圖片、配音、背景音樂或使用額外付費 API；既有角色、珠子素材與正式 released 清單不改。本輪是本地功能預覽，不自行宣告美術或正式發行 Gate 通過。
