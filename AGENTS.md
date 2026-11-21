# AGENTS.md — AI 開發代理工程規範
版本：P0 v1.1｜2026-11-13｜上位依據：`docs/north-star.md` v1.13｜狀態：規格基線（尚未完成程式實作）

## 2026-11-17 使用者本地優先規則（持續有效）

後續變更以本地測試優先。2026-11-17 使用者已確認停止 Netlify 自動部署，並明確授權「你可以推 github 了」；可同步 GitHub 測試分支供本地更新。GitHub 推送授權不等於 Netlify 發布授權：未取得明確指示前，不執行 Netlify 部署、不重新啟用自動建置／發布，也不合併 main。

2026-11-21 本輪例外：使用者明確指示「併回 main & 部署」。將五人政治轉圈圈預覽線（`improve/xu-battle-preview`，含母版保留壓縮套與進站 loading）合併進 `main`，並發布目前 Netlify 站 `political-storm.netlify.app`。此授權取代本輪「不合併 main、不部署」限制；非正式 P6 美術 Gate。後續新的發布或重開常駐自動部署，仍須明確指示。

2026-11-21 本輪：使用者要求為 `https://political-storm.netlify.app/` 設定公開索引。允許搜尋引擎索引遊戲首頁；展示頁、草稿與符石評圖頁不列入公開索引。見 north-star v1.16／ADR-015。此授權不重開常駐自動部署，也不等於 P6 美術 Gate。

2026-11-17 本輪例外：使用者明確授權小洋洋同關「立院西裝 → 便服群眾」兩階段；第二階段沿用既有群眾場景。此指示取代舊版「小洋洋首關必為群眾單階段」限制；群眾同框要求適用於第二階段。

## 0. 指令優先序
遵守平台安全規則 > `docs/north-star.md`（產品範圍與已批准決策的唯一真實來源）> 本文件（代理執行權限與工程規範）> `docs/art-bible.md`、`docs/asset-pipeline.md`、G0-03 治理／命名／Boss 規格 > 其他細部文件 > 經批准的任務卡。文件層級表見 north-star「文件體系」。本文件不得新增或改寫產品決策；規範衝突時停止並提出差異，不得自行降低品質或擴大範圍。

## 1. 每次工作前必讀
1. 讀取上述四份文件及本次任務卡；檢查目前分支、工作樹與既有測試。
2. 先輸出：目標、受影響檔案、不可變項、實作步驟、驗收命令、風險。
3. 僅實作當前階段；禁止自行跳站、重構無關模組、刪除已核准美術。
4. 如無可用工具、來源照片或審核紀錄，明確標註 BLOCKED，不可假稱已完成。
5. 美術調閱：先讀 `art/README.md` 與 `art/registry.json`，再讀該角色 `art/working/bosses/<slug>/KIT.md`。禁止搬移既有 boss 資料夾，禁止另建平行根目錄。新角色未授權不得開夾；已授權用 `npm run scaffold:character-kit`。

## 2. 北極星不可變項
以下為 `docs/north-star.md` 摘要，出入時以 north-star 為準。
- 2D、手機優先 9:16、桌面可玩；6×5 六種符石（火水木光暗心），八方向拖曳，三人隊伍共享 HP（2026-11-17 使用者確認五人改三人），單人 PvE。
- B2-R 精緻日系圓潤搞笑漫畫風；角色辨識度、真人照片姿勢依據及個別政治梗不可妥協。
- **共用畫風、UI、轉珠核心；不共用人物專屬姿勢、表情、場景、政治梗、技能演出。**
- 不把盤面、文字、血條、按鈕烘焙進角色立繪；遊戲 UI 必須可互動。
- 未經人工核准的資產不得發行；未核實政治指控不得當作事實。
- MVP 七位可玩預覽 Boss（小心心、小灣灣、小洋洋、問世間、辣台妹、喵雅雅、韓小魚）× 每人 1 時期、各自採可擴充技能庫，不設 1＋3 數量上限；喵雅雅同關為質詢／直播兩階段；韓小魚同關為造勢／議事兩階段；C005 魯彥彥仍僅命名。未批准不得加抽卡、3D、後端帳號或多人。
- **母版與遊戲檔分離（north-star v1.12）：** 不得就地壓縮或覆寫 `art/` 與使用者原圖；遊戲只讀 `public/assets/game/` 另存匯出。進站 loading 只等當前畫面。不得為壓圖把產品回退成三人舊線。

- 2026-11-18 已授權：既有與新增角色皆可擴充技能庫，每場可選配及受條件約束隨機出招；遵守 seed 重播、冷卻與預告一致性，詳 north-star v1.7。文件更新不代表程式完成。

## 3. 技術決策（提案基線，P0 Gate 批准後鎖定）
- TypeScript（strict）+ Vite + Phaser 3；Vitest 單元／整合測試、Playwright E2E。
- 遊戲核心（盤面、消除、落珠、傷害、狀態）用純 TypeScript，禁止直接依賴 Phaser 物件。
- 內容 JSON + schema 驗證；所有隨機來源注入 seed；時間與動畫同戰鬥邏輯解耦。
- localStorage 僅保存偏好、上次隊伍與最佳成績；不得以紀錄控制角色或難度解鎖；GitHub PR/CI；部署採靜態網站。
- 未確認前不要將技術選型或測試通過寫成已實現事實。

## 4. 目錄（現有結構優先）
```text
src/core/{board,battle,rng}/
src/content/{characters,variants,skills,stages,dialogue}/
src/scenes/  src/ui/  src/effects/
public/assets/{game,backgrounds,bosses/<slug>,effects,orbs,ui}/   # game/ 為另存壓縮套；audio/ 待需要時新增
art/{references,concepts,approved,working,reviews}/          # 已存在；美術工作區（GOV-01）
art-production/{00_style_master,01_prompt_library,07_asset_registry}/  # 已存在；風格、Prompt、資產登錄
docs/{north-star.md,art-bible.md,asset-pipeline.md,bosses/,acceptance/,decisions/}
tests/{unit,integration,e2e,performance}/
```
`art-production/02–06` 舊站別與 `art/` 的對照見 `docs/asset-pipeline.md` §3；不得為對齊範例而搬移、改名既有資料夾。Boss 資料夾 slug（如 `xu-qiaoxin`）與 `C001` 等 ID 的對照見 `docs/G0-03-Fictional-Names-v1.0.md`。人物素材調閱入口：`art/README.md`。

## 5. 分階段 Gate 與禁止跳站
| Gate | 可交付 | 最低證據 |
|---|---|---|
| P0 | 四份規範、資產索引、決策紀錄、角色來源清單 | 文件連結、P0 checklist；人工批准 |
| P1 | 6×5 轉珠灰盒 | 單元測試、手機拖曳錄影、30 局模擬 |
| P2 | 一場完整戰鬥 | 固定 seed 重播、傷害／回合測試、勝敗錄影 |
| P3 | 首位 Boss 精緻整合 | 原圖／照片姿勢對照、審核表、手機實機截圖 |
| P4 | 三位 Boss 差異化 | 每位當次發行配置內全部技能測試、來源、跨角重複檢查 |
| P5 | 打磨與效能 | 390×844/1440×900 E2E、效能、可讀性 |
| P6 | 公開部署 | 正式網址、核准資產 manifest、可回滾 |
| P7 | 擴充 | 新 variant 不改核心、獨立審核 |

**Gate 未通過，不得聲稱完成或進入下一階段。**

## 6. 工程品質
- 每個 bug 先寫可重現測試；盤面生成無開局自動消除；邊界／連鎖／心珠／勝敗優先序必測。
- UI 支援觸控與滑鼠、避免頁面誤捲、色彩之外的符石形狀、音效靜音與 reduced motion。
- 不引入未授權照片、外部 API 金鑰、個資到前端或公開 Git。
- 優先修小範圍，不因圖片難生成就改成幾何圖、低品質卡通或 3D。

## 7. 每次 PR 必填
```text
目標／對應 Gate：
變更檔案：
未修改的不可變項：
測試指令與結果（附真實 log）：
手機與桌面截圖／錄影：
新增資產 ID、Prompt 版本、來源、審核紀錄：
政治內容風險與處理：
成本／返工次數：
已知缺陷／下一步：
```
禁止寫「已測試」「已部署」「已通過美術」而沒有證據。

## 8. 命令約定
當專案初始化完成後，於 package.json 提供 `npm run dev`、`npm run build`、`npm run typecheck`、`npm run lint`、`npm run test`、`npm run test:e2e`、`npm run validate:assets`。**目前只是要求，並非已存在可執行命令。**

## 9. 停止與升級
遇到授權不明、真人辨識不足、姿勢與照片不符、政治指控未核實、資產未批准、重大測試失敗或成本超標，停止該工作並回報「問題／證據／選項／建議」，由負責人決定。

## 10. Boss 美術開發

執行 G0-03 或 Boss 相關任務前，必須閱讀：

- docs/north-star.md
- docs/art-bible.md
- docs/asset-pipeline.md
- docs/bosses/G0-03-Boss-Art-Production-Spec-v1.2.md
- art/README.md（人物四層調閱；再讀該角色 KIT.md）

未經使用者批准，不得將 AI 生成的角色圖
視為正式遊戲素材。

## 11. G0-03 美術治理、虛構命名與凍結

執行美術相關任務前，還必須閱讀：
- `docs/G0-03-A0-Art-Governance-and-Unfreeze-Gate-v1.0.md`
- `docs/G0-03-Fictional-Names-v1.0.md`

首批三位 Boss 玩家可見名稱：**小心心、小灣灣、小洋洋**；其他已登錄名稱：**問世間、辣台妹、喵雅雅、韓小魚、魯彥彥**。虛構黨派：**藍天黨、綠地黨、白衫黨**。真人原型僅限內部來源對照；不擅自修改現有角色 ID 或資料夾名稱。

**Codex 目前凍結。** 文件核准、目錄建立或角色參考圖確認均不構成解凍。僅在使用者針對單一任務明確授權後才可執行；不得自行擴大範圍、合併 PR、覆蓋批准素材或啟用額外付費 API。圖片生成每輪最多 3 張；同角色連續 2 輪未通過驗收即停止，須人工批准才能重啟。

若本文件與其他舊版規格出現真人姓名、技能數量、首期場景、停止條件或資產路徑衝突，優先列出差異並請使用者決定；不得自行覆蓋已批准決策。

2026-11-16 任務例外：使用者已明確授權 C002 同關西裝 → 皇冠兩階段，依 north-star v1.4／ADR-002 執行；不構成其他角色或一般變身系統的自動解凍。

2026-11-19 本輪使用者明確授權 C004 問世間參考資料加工及第四位角色可玩整合。以 north-star v1.8／ADR-009 為本輪依據，替代先前該角色暫停限制；只交付測試分支，不作正式美術批准、main 合併或 Netlify 發布。

2026-11-19 本輪使用者明確授權 C006 辣台妹參考資料加工及第五位角色可玩整合。以 north-star v1.9／ADR-010 為本輪依據；C005 仍保留給魯彥彥。只交付測試分支，不作正式美術批准、main 合併或 Netlify 發布。玩家可見名稱為辣台妹。

2026-11-21 本輪使用者明確要求「以王世堅的製作方式製作喵雅雅」。以 north-star v1.14／ADR-013 為本輪依據；C007／miao／miao-yaya，玩家可見名稱喵雅雅，同關質詢西裝與深夜直播。C005 仍僅命名。只交付測試分支，不作正式美術批准、main 合併或 Netlify 發布。

2026-11-21 本輪使用者明確要求「以王世堅的製作方式製作韓小魚」。以 north-star v1.15／ADR-014 為本輪依據；C008／han／han-xiaoyu，玩家可見名稱韓小魚，同關庶民造勢與國會殿堂。C005 仍僅命名。只交付測試分支，不作正式美術批准、main 合併或 Netlify 發布。

2026-11-20 使用者要求一次訂好人物素材調閱與封裝。以 north-star v1.10 為準：先讀 `art/README.md` 與 `art/registry.json`，再讀該角色 `KIT.md`。禁止搬既有 boss 資料夾。產品範圍不變。

2026-11-21 使用者核定母版不就地壓縮，遊戲另存 WebP；壓圖與 loading 接到五人政治轉圈圈預覽線。以 north-star v1.12 為準。同日稍後明確指示併回 `main` 並部署，見 north-star v1.13／ADR-012。
