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

## 我方角色與隊伍（v1.6 計畫，尚未實作）

所有已推出的我方角色直接可選，新角色隨更新直接開放。Boss 名單與我方可用名單分開管理；不因 C001–C003 已作為對手推出，就推定皆能入隊。具體我方名單、成員 ID、能力、珠屬性對應／相剋及人數 N 仍待定；若採三人，從開放名單自由選隊友。不可先加解鎖條件、碎片或抽卡欄位。

最後隊伍僅為選擇便利，不是角色所有權。讀不到、毀損、重置或舊版本隊伍含失效 ID 時，回到可用名單讓玩家重新選擇，不得鎖住角色。能否重複選角及隊員／對手同角色同場，另行決策。詳見 [開發路線](development-roadmap.md)。
