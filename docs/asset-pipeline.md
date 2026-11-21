# Asset Pipeline — AI 美術資產生產與治理
版本：P0 v1.1｜上位依據：`docs/north-star.md` v1.13｜狀態：流程規格，未宣稱已取得素材授權或生成正式圖

## 1. 產線七站與 Gate
| 站 | 輸入 | 產出 | 不能跳過的檢查 |
|---|---|---|---|
| A 來源 | 照片、新聞、公開發言 | source.json、source_id | URL、日期、權利／風險狀態 |
| B 分析 | 來源、角色時期 | identity.md、pose.md、era.json | 真人動作可觀察，禁止捏造 |
| C Prompt | 8 個模組（見 `docs/art-production-plan.md`） | prompt.txt、generation.json | 完整 prompt、工具／版本可追溯 |
| D 生成 | 參考圖、prompt | candidates/ | 先低成本構圖，再正式主圖 |
| E 審核 | 候選圖、來源 | review.json | 人工批准＋風格／辨識／授權 |
| F 匯出 | 已核准原圖（只讀） | 另存 WebP/PNG 於 `public/assets/game/`，hash | 母版不被覆寫；尺寸、透明度、壓縮只寫進匯出檔 |
| G 整合 | 核准輸出 | asset-manifest.json | 正式包只允許 approved |

## 2. ID 與檔名
- 角色：`C001` 小心心（原型徐巧芯）、`C002` 小灣灣（原型蔣萬安）、`C003` 小洋洋（原型沈伯洋）（僅專案內部 ID，日後不得重用）。與資料夾 slug、目標 ID 的對照以 `docs/G0-03-Fictional-Names-v1.0.md` 為準。
- 時期：`ERA01`；事件：`EVENT001`；狀態：`idle`, `attack`, `hit`, `boss_win`, `boss_lose`。
- 資產 ID：`C002-ERA01-EVENT001-idle-v001`。
- 檔名：`idle_v001.webp`；版本不可覆寫已發行的同名 hash。
- 日期用 ISO 8601，來源記錄 UTC offset；sha256 以實際位元組計算。

## 3. 目錄與站別對照
本地已採 `art/` 工作區（A0 治理文件 GOV-01），以下為實際路徑；`art-production/02–06` 為舊版範例名稱，**不建立、不遷移**，僅作站別對照。

| 站 | 實際路徑 | 舊版範例名稱 |
|---|---|---|
| 風格／負面規則 | `art-production/00_style_master/` | 同左 |
| Prompt 模板 | `art-production/01_prompt_library/` | 同左 |
| A 來源、B 分析 | `art/references/{bosses/<slug>,style}/` | `02_character_registry`、`03_reference_sources` |
| D 生成候選 | `art/concepts/bosses/<slug>/` | `04_generations` |
| E 審核紀錄 | `art/reviews/` | `07_asset_registry/review-log.csv` |
| 人工批准母版 | `art/approved/{bosses/<slug>,backgrounds}/` | `05_approved_assets` |
| F 匯出加工 | `art/working/{bosses,effects}/`（加工仍保留母版級檔案）→ 遊戲壓縮套 `public/assets/game/` | `06_game_exports` |
| G 整合 | `public/assets/{game,bosses/<slug>,backgrounds,effects,orbs,ui}/`＋`art-production/07_asset_registry/asset-manifest.json` | 同左 |

`<slug>` 為現有資料夾名（`xu-qiaoxin`、`chiang-wanan`、`shen-boyang`）；資產檔名仍使用 `C001-ERA01-EVENT001-...` 格式。`art/references/` 與 `art/concepts/` 如權利未明，應放私有／存取受控空間；公共 Git 僅保留不侵權的 metadata、來源連結與核准輸出。人物四層與 agent 調閱見 `art/README.md`、`art/registry.json`；不得為整齊而搬既有 boss 資料夾。

## 4. Prompt 版本管理
每次生成保存：
```json
{
  "asset_id": "C003-ERA01-EVENT001-idle-v001",
  "character_id": "C003",
  "era_id": "ERA01",
  "event_id": "EVENT001",
  "state": "idle",
  "prompt_modules": {
    "STYLE_MASTER": "v1",
    "CHARACTER_ID": "v1",
    "ERA_VERSION": "v1",
    "EVENT_CONTEXT": "v1",
    "POSE_REFERENCE": "v1",
    "BATTLE_STATE": "v1",
    "RESULT_STATE": null,
    "NEGATIVE_RULES": "v1"
  },
  "tool": null,
  "model": null,
  "model_version": null,
  "reference_source_ids": [],
  "seed": null,
  "generated_at": null,
  "output_size": null,
  "cost": null,
  "status": "draft"
}
```
所有 null 表示**尚未取得資料**，不能憑空補填。正式生成須另存完整 prompt 文字、工具參數、候選路徑、使用成本及 hash。

## 5. 審核狀態與簽核
`draft → candidate → review → approved → exported → released`；不合格退回 candidate 或標 rejected。
- `approved` 必須有人工審核者、時間、圖片 hash、來源使用依據、四項品質分數。
- `exported` 必須能回溯核准來源原圖及轉檔指令；遊戲檔與母版不得同路徑、不得同 hash 充當彼此。
- 2026-11-21：使用者核定母版不就地壓縮。F 站只**另存**遊戲套；禁止用壓縮結果覆寫 `art/approved/`、`art/working/`、`art/concepts/` 或使用者交付的原 PNG。印刷／貼紙／贊助使用母版。`public/draft/` 若與母版 byte 相同，不得再被遊戲直接載入。
- `released` 必須有對應 release tag／manifest。
- 不可用「AI 自行判定通過」取代人類批准。

## 6. 發行驗證
資產清單每筆至少含 `asset_id`, `character_id`, `variant_id`, `event_id`, `state`, `path`, `sha256`, `approval_id`, `license_status`, `status`。
- 僅 `status=approved` 或已核准且 `exported` 的資產可進正式打包；release 前需人工再次核對。
- `license_status` 必須是 `cleared`，`unknown`／`restricted` 不得進公開包。
- 缺少 attack/hit/win/lose 時可回退**同角色同時期核准 idle**，但不得指向他角圖片。
- 程式讀取 manifest，絕不直接掃描 `art/concepts/`（舊版名稱 `04_generations`）。

## 7. 品質與成本紀錄
- 四項評分：辨識、畫風、動作獨特性、UI 可讀性，皆 ≥4/5。
- 每次重試記錄：失敗原因、Prompt 變更、候選 hash、成本、耗時。
- 每輪最多 3 張候選；同一角色連續 2 輪不達標即停工重查，須使用者批准才能重啟；不靠無限抽卡式生圖（north-star、A0 治理 GOV-02／GOV-04）。
- 額外付費圖片 API 預算 NT$0。
- 每階段追蹤：圖片生成次數、採用率、返工原因、成本、最終壓縮大小。
- 同一角色版本先 1 張高品質主圖＋必要 2–3 差分；勝敗以程式動畫優先。

## 8. 來源、政治內容與授權
來源紀錄區分：可核對事實／公開評論／未核實主張／虛構諷刺。不能以戲劇效果暗示未證實犯罪或秘密操控；跨黨派採同一準則。照片「可供參考」不等於能直接發行；正式發行前確認著作權、肖像與名譽風險。需要時進行法律審查。

## 9. Git 與儲存
- Git：四份規範、prompt、metadata、schema、manifest、審核紀錄（移除個資）。
- 大型原圖：Git LFS 或私有資產儲存；不要把未授權原照放公共 repo。
- 正式遊戲只讀 `public/assets/`（現行戰鬥／首頁讀 `public/assets/game/`）由核准匯出產生的素材，不讀 `art/` 母版、不以 Vite 把母版 PNG／JPG 打進線上包。
- 保留 hash、批准紀錄、版本對照，支持回滾與撤換。

## 10. P0 實際待辦
1. 三位 Boss 首期場景已批准（戰鬥議場／市政發布中心／群眾集會・洋流廣場，見 north-star）；各自的新聞事件來源與時期細節仍待審核。
2. 登錄實際參考照片的來源／權利／動作 ID（目前未核定）。
3. B2-R 品質基準圖已由使用者確認（見 art-bible §H）；正式 `reference_asset_id`、SHA-256、授權與存放路徑仍待登錄。
4. 審核人：使用者（AI 僅可預檢）；預算：額外付費 API NT$0；單輪上限 3 張。生成工具仍未核定。
5. 用一個**可合法使用的示例素材**走通 A→G，產生真實審核／匯出／載入證據（目前尚未執行）。

## 聲音素材增補（v1.6）

聲音亦須登錄來源／作者、來源 URL、取得日期、授權名稱與版本、授權證據、遊戲使用／剪輯／循環／混音／散布範圍、商用限制與署名要求、原檔及衍生輸出 hash、加工紀錄與核准狀態。自製合成音記錄程式／譜面版本；生成音另存工具、Prompt、版本與使用條款。不得假設「罐頭音效」免費或公開錄音可任用。

背景曲另存循環起訖點、輸出格式與混音／峰值檢查；笑聲僅採來源清楚、許可範圍足夠的素材。未核准者不能進正式發行清單。本輪不新增音檔，規格見 [聲音規格](gameplay-spec.md#初版聲音規格)。

## 2026-11-18：實際管理入口

工作素材總索引、六類模板、現行合成說明與驗證已建立，見 [素材管理](asset-management.md)。工作索引不等於正式核准清單；圖中文字未核對者維持 not-audited。三個人物交接包先看 CURRENT_FIRST，原圖、程式覆字及實機截圖共同交付。


## 2026-11-19 C004 問世間任務授權（north-star v1.8）

使用者明確要求「把這些參考資料重新編製成可讓遊戲使用的素材檔，並讓遊戲第四個角色可以玩」。此任務取代先前「停止人物製作／僅命名登錄」對問世間的限制，准許 C004／wen／wen-shijian 的素材加工、試玩整合與測試分支交付；其餘人物與未授權擴充維持原範圍。四位對手、六種造型任選三人；不新增相剋、抽卡或解鎖。以本輪文字技能規格優先於參考圖內文字。

五招為議場直球、願賭服輸、禮到，問題也到、行李箱・打包走人、Over My Dead Body!!（蓄勢／強攻屬同一招）。送禮加可拆障礙；行李箱收走部分攻擊珠再替換；達成承諾 Combo 則主動撤盾。詳 [C004 規格與素材](bosses/C004-wen-shijian.md)／[ADR-009](decisions/ADR-009-wen-playable.md)。所有數值為本地試玩值。

新生成輸出留在 public/draft/wen-shijian，以 bundle.json 記錄來源、SHA256、圖集座標與分層限制；本任務明確授權引用試玩素材，但不代表人工正式美術核准或 P6 發行通過。不覆寫前三人批准母版。僅推 GitHub 測試分支；不合併 main、不部署或重啟 Netlify 自動發布。禮物是明示虛構的通用遊戲道具，引述候選仍待查核，不宣稱真實歷史事件。


## 2026-11-19 C006 辣台妹任務授權（north-star v1.9）

使用者確認問世間已以設定圖編成可玩關卡與招式特效，並要求「開個分支試試看辣台妹這個新人物」。此任務准許 C006／cai／cai-yingwen 的素材加工、試玩整合與測試分支交付；C005 魯彥彥仍僅命名。五位對手、七種造型任選三人；不新增相剋、抽卡或解鎖。以本輪文字技能規格優先於參考圖內文字。玩家可見名稱為辣台妹；內部原型僅作取材。

五招為冷靜論述、爬山大絕梗、貓奴召喚、社群海巡・吃粉圓冰、台灣隊長・四重戰略（蓄勢／強攻屬同一招）。爬山為減傷＋下一次普攻強化；貓奴為敵方回復不加永久護盾；粉圓冰把部分攻擊珠改為心珠。詳 [C006 規格與素材](bosses/C006-cai-yingwen.md)／[ADR-010](decisions/ADR-010-cai-playable.md)。所有數值為本地試玩值。

新生成輸出留在 public/draft/cai-yingwen，以 bundle.json 記錄來源、SHA256、圖集座標與分層限制；本任務明確授權引用試玩素材，但不代表人工正式美術核准或 P6 發行通過。不覆寫前四人批准母版。僅推 GitHub 測試分支；不合併 main、不部署或重啟 Netlify 自動發布。粉圓冰與貓奴為明示虛構遊戲機制，引述候選仍待查核，不宣稱真實歷史事件。不使用現實政黨徽記或國旗作為正式識別。

## 2026-11-20 人物素材調閱與封裝（north-star v1.10）

產品範圍不變：五位可玩預覽、C005 魯彥彥仍僅命名、非正式發行。使用者要求一次訂好人物資料夾，避免後續 agent 找不到檔或搬亂舊角色。

調閱入口：`art/README.md`、`art/registry.json`，再讀該角色 `art/working/bosses/<slug>/KIT.md`。四層為 `art/references/bosses/<slug>/`（你給的原圖，遊戲不載入）→ `art/working/bosses/<slug>/`（KIT／Prompt／bundle）→ `public/draft/<slug>/`（預覽 PNG／圖集）→ `public/assets/bosses/<slug>/`＋asset-manifest（released）。禁止搬移 C001–C003 歷史拆件，禁止另建平行根目錄。C006 五張使用者原圖已入 `art/references/bosses/cai-yingwen/`。人物包：`npm run package:character-kit -- --character=cai`。新角色未授權不得開夾；已授權用 `npm run scaffold:character-kit`。可玩預覽為去 UI 圖集＋程式特效；未交付 PSD、肩肘骨架或每招分件 PNG，KIT 不得宣稱這些已存在。

## 2026-11-21 C007 喵雅雅任務授權（north-star v1.14）

使用者要求「以王世堅的製作方式製作喵雅雅」。准許 C007／miao／miao-yaya 依問世間的四層素材與可玩預覽加工，並交付測試分支。玩家可見名稱為喵雅雅。同關兩階段為議會質詢與深夜直播。六位對手、九種造型任選三人。C005 魯彥彥仍僅命名。選擇頁與戰鬥場景改為無文字議場，質詢與直播人像已去背。非正式美術簽核，不合併 main，不部署。詳 [C007](bosses/C007-miao-yaya.md) 與 [ADR-013](decisions/ADR-013-miao-playable.md)。

使用者要求「以王世堅的製作方式製作韓小魚」。准許 C008／han／han-xiaoyu 依問世間與喵雅雅的四層素材與可玩預覽加工，並交付測試分支。玩家可見名稱為韓小魚。同關兩階段為庶民造勢與國會殿堂。七位對手、十一種造型任選三人。C005 魯彥彥仍僅命名。選擇頁與兩階段戰鬥共用無文字夜間廣場，兩張人像已去背；第二階段加上金色濾鏡，本輪沒有獨立議場內景。非正式美術簽核，不合併 main，不部署。詳 [C008](bosses/C008-han-xiaoyu.md) 與 [ADR-014](decisions/ADR-014-han-playable.md)。
