# Art Production Plan｜逐站素材與 Prompt 工作 v1.3

> 上位依據：`docs/north-star.md` v1.8；美術階段、權限與生成上限以 `docs/G0-03-A0-Art-Governance-and-Unfreeze-Gate-v1.0.md` 為準。

## 生產原則
**一角一時期一張高品質主立繪＋最多 2–3 必要差分**；待機/攻擊/受擊/勝敗盡量用核准素材與程式特效完成。B2-R 風格共用，但角色專屬姿勢、表情、背景、政治梗與技能演出絕不直接複用。

## 分站素材計畫
| 站 | 要做的素材／文案 | 來源與 Prompt | 驗收 |
|---|---|---|---|
| P0 | B2-R 樣板、三角色來源索引、Prompt 模組、命名與檔案結構 | STYLE_MASTER、CHARACTER_ID、ERA_VERSION、EVENT_CONTEXT、POSE_REFERENCE、BATTLE_STATE、RESULT_STATE、NEGATIVE_RULES | 樣板 hash、來源與權利、A→G 演練 |
| P1 | 六色珠、棋盤背景、共用 UI 草圖 | 符石圖案規格與色盲辨識 | 6×5 手機可讀；不需 Boss 正式圖 |
| P2 | HP/狀態 icon、傷害字、簡易特效 | UI 規格與程式特效 | 勝敗流程可用占位素材測 |
| P1–P2 平行（A0–A3） | 參考來源表、小心心設定圖，通過後小灣灣／小洋洋設定圖與三張場景設定圖 | 真人姿勢 ID＋事件來源；每輪 ≤3 張 | 使用者逐位批准；非遊戲素材 |
| P3（小心心 A4–A5） | 小心心主圖、場景、2–3 差分、專屬技能效果 | 真人姿勢 ID＋事件來源＋完整 Prompt | 人工 4 指標 ≥4/5；實機整合 |
| P4（小灣灣、小洋洋 A4–A5；A6） | 另兩 Boss 的主圖、差分、場景、技能演出 | 每位獨立姿勢/場景/事件模組 | 三角無專屬元素誤用；來源核准；G0-03 最終驗收 |
| P5 | 壓縮、透明度、字體可讀、動畫減量 | 轉檔與 manifest；**只另存遊戲套，不壓母版** | 低階手機 FPS、資產大小、權利 |
| P6 | 發行核准資產、縮圖、遊戲封面 | 版本化輸出 | release hash 與審核一致 |
| P7 | 新時期/事件/結局插畫 | 繼承 STYLE_MASTER，新增 era 模組 | 不破壞舊時期 |

## Prompt 生產八模組
1. STYLE_MASTER（共用 B2-R，不含姿勢）
2. CHARACTER_ID（臉型、髮型、體態與參考圖）
3. ERA_VERSION（時期、服裝、狀態）
4. EVENT_CONTEXT（可查證事件、諷刺場景）
5. POSE_REFERENCE（真人照片 pose_source_id）
6. BATTLE_STATE（idle/attack/hit）
7. RESULT_STATE（boss_win/boss_lose）
8. NEGATIVE_RULES（禁跨角黑影/前伸手/烘焙 UI/錯誤手指）

## 資料夾與登錄
`art/references/bosses/<slug>/` → `art/concepts/bosses/<slug>/` → `art/reviews/`（審核）→ `art/approved/bosses/<slug>/` → `art/working/` → `public/assets/bosses/<slug>/`（實際路徑；與舊版 `art-production/03–06` 的對照見 `docs/asset-pipeline.md` §3）。完整 Prompt、工具、模型版本、參考 ID、日期、seed（若支援）、生成次數、成本、圖片 hash、審核人都記錄在 registry；未核准不得搬入正式發行路徑。

## 建議工具（待 P0 選定）
- AI 生成：擇一主要模型與備援模型，記錄版本；不假設每種工具都支援 seed 或局部編輯。
- 編修：支援分層與去背的圖像編輯工具（例如 Krita、Photopea 或其他已授權工具）。
- 輸出：PNG 透明素材、WebP 遊戲資產；使用可重現轉檔指令。
- 索引：JSON manifest＋CSV 審核與成本表；Git 管 metadata，大圖用 Git LFS／受控儲存。

## 成本止損
先草圖姿勢與臉，再正式渲染；每輪最多 3 張，同角色連續 2 輪不合格就停止（兩輪合計最多 6 張，不得以改檔名、換工作階段或換提示詞重置計數），分析是來源、Prompt、模型還是構圖問題，須使用者批准才能重啟。額外付費 API 預算 NT$0，未經負責人同意不可超支。
