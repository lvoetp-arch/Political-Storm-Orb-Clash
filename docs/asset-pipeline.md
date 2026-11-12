# Asset Pipeline｜政壇風暴：轉珠攻防戰
**Political Storm: Orb Clash｜P0 v1.1**

## 七站生產管線
A 來源照片/新聞 → B 角色特徵與姿勢分析 → C 模組 Prompt → D 生成候選 → E 人工審核 → F 切圖、WebP/PNG 匯出、hash → G 核准素材 manifest 與遊戲整合。
各站紀錄來源 ID、日期、工具及模型、提示詞、輸出 SHA-256、審核人及成本。不得跳過 E。

## 正式 ID
`C001` 徐巧芯、`C002` 蔣萬安、`C003` 沈伯洋。
`ERA01` 時期、`EVENT001` 事件，`idle/attack/hit/boss_win/boss_lose` 狀態。
例如：`C003-ERA01-EVENT001-idle-v001`；發行版本的 hash 與檔名不得無記錄覆寫。

## 目錄
```text
art-production/
  00_style_master/
  01_prompt_library/templates/
  02_character_registry/C001/ERA01/EVENT001/
  03_reference_sources/C001/ERA01/EVENT001/
  04_generations/C001/ERA01/EVENT001/candidates/
  05_approved_assets/C001/ERA01/EVENT001/
  06_game_exports/C001/ERA01/EVENT001/
  07_asset_registry/{asset-manifest.json,review-log.csv,cost-log.csv}
```
照片與候選原圖權利未明時存受控私有儲存，不應因 repo 私有就忽略權利審核；發行遊戲只載入 `public/assets/` 的批准輸出。

## Prompt 的八個模組
STYLE_MASTER（所有角色共用畫風）、CHARACTER_ID（臉型與真人來源）、ERA_VERSION（時期／服裝）、EVENT_CONTEXT（有來源事件與場景）、POSE_REFERENCE（照片手勢／姿勢）、BATTLE_STATE（待機／攻擊／受擊）、RESULT_STATE（勝／敗）、NEGATIVE_RULES（禁止重複元素及錯誤）。

每次生成另存完整組裝 Prompt、各模組版本、來源圖片 ID、模型版本、seed（如支援）、參數、日期、成本、圖片 hash。未知值留 null，禁止捏造。

## 審核流程
`draft → candidate → review → approved → exported → released`；不合格 `rejected`。進入 approved 必須由專案負責人明確人工批准，保存審核人/時間/hash/辨識度/畫風/姿勢/手機可讀性分數。四指標均 ≥4/5，權利狀態 `cleared`；其他不可進正式包。缺少差分可回退同一人物同一時期已核准 idle，禁止跨人物回退。

## 成本與迭代
先做低成本姿勢草圖，再做高品質主圖。每個 Boss 時期先 1 張主立繪＋必要 2–3 差分，勝敗多用程序動畫。每次重試記錄失敗原因、Prompt 變更、花費、生成數與採用率；同方向五次仍不通過，停止盲目生成。

## 內容與權利治理
區分新聞可核對事實、公開評論、未核實主張和虛構漫畫諷刺；跨黨派採相同尺度，不以暗喻暗示未經證實的犯罪與秘密操縱。登錄原照片/新聞 URL、作者/權利、檢索日期、使用範圍。參考照片不等於可直接散布。必要時進行法律審查。

## Git 與部署 Gate
Git 版本管理文件、Prompt、metadata、公開可用輸出；大型圖用 Git LFS 或私有資產儲存。manifest 包含 asset_id、character_id、variant_id、event_id、state、path、sha256、approval_id、license_status 和 status。禁止程式從 `04_generations` 載圖，發版前比對 manifest 和核准 log。P0 必須用一份可合法使用的示例資產完成 A→G 演練並取得證據。
