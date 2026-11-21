# Character System｜角色、時期與事件資料 v1.3
> 上位依據：`docs/north-star.md` v1.10；名稱與 ID 對照以 `docs/G0-03-Fictional-Names-v1.0.md` 為準；技能以 Boss 規格 v1.2 §1 為準。人物素材調閱以 `art/README.md` 為準。

## 資料關聯
`character → variant(era) → event → state`，並關聯 `skills[]`, `dialogues[]`, `asset_ids[]`, `source_ids[]`。同一政治人物可有多時期，MVP 每人一個首期關卡；C002 經使用者批准，在同一關內由西裝階段切換皇冠階段，並非另開兩個時期／關卡。C003 同關採立院西裝 → 便服群眾（ADR-003）；其他未批准多時期及變身仍保留 P7。

## 建議 Schema（示意，不是已完成程式）
```json
{
  "character_id": "C003",
  "folder_slug": "shen-boyang",
  "display_name": "小洋洋",
  "variant_id": "C003-ERA01",
  "era_id": "ERA01",
  "event_id": "EVENT001",
  "event_date": null,
  "verified_source_ids": [],
  "pose_source_ids": [],
  "scene": "立院攻防・學霸質詢",
  "stats": {"max_hp": null, "attack": null, "defense": null},
  "skills": ["學霸論述", "問 A 答 A+", "博士學霸・英文溜", "台北大洋流"],
  "dialogues": {"intro": [], "attack": [], "hit": [], "boss_win": [], "boss_lose": []},
  "assets": {"idle": null, "attack": null, "hit": null, "boss_win": null, "boss_lose": null},
  "phase_id": "phase_1",
  "next_phase_id": "phase_2",
  "approval_status": "draft"
}
```
**null 是待決策，不准 AI 自行填造真實事件或最終數值。** 真人原型姓名不得寫入任何玩家可見欄位（`display_name`、台詞、技能說明）。

## 可擴充技能庫與場次配置
適用既有及新增角色。`skills[]` 表示角色／版本已登錄技能庫，長度不限；下方四招只是既有資料示例。同一分類可登錄多招，例如「禮到，問題也到」與「行李箱・打包走人」可為兩個獨立干擾技能，不因數量限制合併。

每場另以 `encounter_config` 關聯技能池、固定／隨機選配模式、抽選數量、權重、重複規則與階段條件；場次實例保存實際選配、seed、配置版本及已預告行動。這是待實作的資料模型，不代表現有程式已支援。

技能逐筆記錄穩定 `skill_id`、功能標籤、來源、台詞、素材與核准／實作狀態。候選美術與待查核技能可以登錄，但不得進入正式發行抽選池。新增技能不必先新增人物時期；既有角色也可在同一版本擴充，保留版本及審核紀錄。


## 三位 MVP Boss 角色表
場景與技能已批准（north-star），此表不得另立版本。

| ID | 角色（原型） | 首期場景 | 技能（普攻／防禦／干擾／必殺） | P0 待補 |
|---|---|---|---|---|
| C001 | 小心心（徐巧芯） | 戰鬥議場 | 言語攻擊／戰鬥藍／中指衝擊波／魔音直笛・議場交響曲 | 時期細節、事件來源、姿勢照 |
| C002 | 小灣灣（蔣萬安） | 市政發布中心 | 市長發言／生生有鮮乳／問 A 答 B／萬安警報・全城戒備 | 時期細節、事件來源、姿勢照、黑影隱喻風險評估 |
| C003 | 小洋洋（沈伯洋） | 立院攻防・學霸質詢 → 群眾集會・洋流廣場（第二階段與群眾同框） | 學霸論述／問 A 答 A+／博士學霸・英文溜／台北大洋流 | 時期細節、事件來源、姿勢照 |

## 台詞與政治事件治理
每句台詞要有 `dialogue_id`, `variant_id`, `context`, `text`, `content_type`, `source_ids`, `approved_by`。`content_type` 僅可為 `verified_quote`, `parody`, `fictional_dialogue`；真實引言需核對原文、時間與出處；諷刺台詞不得偽裝成真人引言。未核實的指控不進台詞。

## 狀態與素材
`idle`, `attack`, `hit`, `boss_win`, `boss_lose`。缺少狀態差分只允許使用同一 variant 已核准 idle，不可跨角色借圖。背景和人物立繪分層，UI 與盤面由程式產生。

## 新增時期流程（P7）
新增 era/event → 核實來源 → 真人姿勢 → Prompt → 主圖與差分 → 人工審核 → 新技能與數值 → 自動測試 → 手機驗收 → 發行。既有 variant 版本與資產 hash 不得靜默覆寫。

## C002 兩階段例外

同一 variant 的 phase 1（西裝）→ phase 2（皇冠）；第一階段敵 HP=0 進 transitionPending，不是 won。轉場結束才建立皇冠血條，保留全局回合／盤面／統計並重設階段回合與負面狀態。詳見 `decisions/ADR-002-chiang-two-phase.md`。

## 我方角色與隊伍（2026-11-18 更正）

使用者已確認隊友從現有對戰角色選擇。五位示意人物方案廢止，改用現有三位人物五種造型；全部直接開放，不需通關。三人出戰，依本輪已告知的預設允許同人物不同造型同隊，同一造型不重複；未定案的未來新增人物不自動加入。

| 相容我方 ID | 玩家可見人物 | 造型 | 對戰身份 | 專長／主動技 |
|---|---|---|---|---|
| voice | 小心心 | 議場風暴 | xu | 宣傳／議場風暴（原宣傳造勢，效果不變） |
| procedure | 小灣灣 | 市政西裝 | chiang | 法務／市政防線（原程序防線） |
| oversight | 小灣灣 | 王冠主場 | chiang | 監督／王冠整備（原公開檢視） |
| knowledge | 小洋洋 | 立院西裝 | shen | 論述／論述整理 |
| participation | 小洋洋 | 群眾便服 | shen | 動員／群眾應援（原互助動員） |

保留五個穩定 ID 是為了讓已有隊伍／技能資料延續，不表示玩家仍使用職能人物；`src/content/playerRoster.ts` 現在保存真實遊戲身份、造型、場景及現有立繪來源。選隊卡、出戰席與戰鬥隊友頭像全部改用同一來源，不只換名字。對手和隊友資料分開保存，角色身份共享；敵方招式與數值不因此改動。

每種造型保留一項專長（+25% 試玩值）及一個主動技能，詳見 [PR-005](work-items/PR-005-player-specialties-and-skills.md)。本輪只改角色來源、技能顯示名及介面，不增加技能數或變更冷卻／效果。

最後有效隊伍仍用 `political-storm:last-team:v1` 保存三個我方 ID，不保存所有權或冷卻。缺失／損壞／失效 ID 時重新選隊，儲存被封鎖仍可玩；所有造型直接開放。重試與雙階段保留隊伍的既有規則不變。

人物素材由瀏覽器依來源比例裁切／縮放，重用現有去背程式；每 URL 載入一次，不重繪五官、不覆寫原圖、不宣告新的正式美術核准。裁切、來源與華麗化驗收見 [本輪紀錄](acceptance/opponent-allies/README.md)。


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
