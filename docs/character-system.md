# Character System｜角色、時期與事件資料 v1.3
> 上位依據：`docs/north-star.md` v1.8；名稱與 ID 對照以 `docs/G0-03-Fictional-Names-v1.0.md` 為準；技能以 Boss 規格 v1.2 §1 為準。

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

人物素材由瀏覽器依來源比例裁切／縮放，重用現有去背程式；每 URL 載入一次，不重繪五官、不覆寫原圖、不宣告新的正式美術核准。執行期讀取的是 `public/assets/game/` 匯出檔，母版仍在 `art/`。裁切、來源與華麗化驗收見 [本輪紀錄](acceptance/opponent-allies/README.md)。
