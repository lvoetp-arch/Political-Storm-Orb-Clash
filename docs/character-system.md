# Character System｜角色、時期與事件資料 v1.3

> 上位依據：`docs/north-star.md` v1.6；名稱與 ID 對照以 `docs/G0-03-Fictional-Names-v1.0.md` 為準；技能以 Boss 規格 v1.2 §1 為準。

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

## 我方角色與隊伍（三人流程本地初版）

所有已推出的我方角色直接可選，新角色隨更新直接開放。Boss 與我方名單分開。使用者已確認「五人改三人」；現有五位示意頭像供五選三，同隊不重複，選取順序為顯示順序，無隊長效果。

`src/content/playerRoster.ts` 保存五位穩定 ID、職能標籤、既有圖集裁切位置及珠類識別：voice／發聲、knowledge／查證、participation／參與、procedure／問責、oversight／監督。2026-11-18 已接上各自的功能珠專長＋一個主動技能，技能與試玩值在 `src/content/playerAbilities.ts`；三人共用既有 HP／基礎攻擊／回復，五種攻擊珠皆有效。初版不做珠屬性相剋，沒帶對應專長的珠仍有效。倍率／技能細節／冷卻已配置供本地測試，尚非最終平衡。

最後隊伍只保存選擇，不保存角色所有權；storage key 為 `political-storm:last-team:v1`，內容 `{version:1,members:[三個ID]}`。不存在、毀損、重複、非三人、版本不符或失效 ID 時回到自由選隊。寫入被阻擋仍可開始，提供提示。正常從對手選擇進入組隊；舊 `?stage=`／`?battle=1` 連結為相容用途，以最後有效隊伍或預設三人進戰鬥。重試保留三人，轉場亦不改隊伍。

詳見 [ADR-004](decisions/ADR-004-three-member-team-draft.md)。無帳號、抽卡、碎片、解鎖系統；本輪沒有新生成頭像，既有圖集仍為整合預覽來源。

## 隊員能力資料（2026-11-18 本地初版）

在既有我方穩定 ID 上，以 `kind` 對應專長，`playerAbilities.ts` 保存每人的技能效果、目標、冷卻、說明與共用試玩參數；不新增一套重複 ID。數值明示為試玩值，不作最終平衡核准。專長是基礎攻擊上的額外優勢，不是讓某色珠出傷的必要條件。

戰鬥內保存三位成員各自的技能可用／冷卻狀態；暫停／讀紀錄／重繪不推進冷卻。重試重設，雙階段保留全局回合與技能狀態，不讓換階段重置技能。無隊長技、升級、裝備、個人死亡或所有權欄位。

現有職能標籤與頭像沿用；敵我共享主題僅為能力設計參考，Boss 名單仍不自動成為我方。工作項目見 [PR-005](work-items/PR-005-player-specialties-and-skills.md)。

實作分工：`core/team/abilities.ts` 提供專長、減傷與技能冷卻狀態，`core/battle/playerSkills.ts` 提供施放條件與純效果結算。`Battle.party` 保存出戰三位、每人的 `readyAt` 全局回合及減傷旗標；不保存冷卻到 localStorage。原兩參數 `createBattle` 保留無專長的純基準供測試，實際遊戲傳入選定三人。
