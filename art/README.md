# 美術角色怎麼找（給 agent 與本地的第一份）

之後每個 session 做人物，先讀這份，再打開該角色的 `KIT.md`。  
**不要搬既有 boss 資料夾，也不要另建一套平行目錄。** 舊角色看起來亂，是歷史拆件；用 KIT 當地圖，不要整理檔案。

機器可讀總表：`art/registry.json`。顯示名／slug：`docs/G0-03-Fictional-Names-v1.0.md`。  
產品依據：`docs/north-star.md` v1.10（2026-11-20 人物素材調閱與封裝）。

## 每個角色固定四層

| 層 | 路徑 | 放什麼 | 遊戲會載入？ |
|---|---|---|---|
| 1 你給的原圖 | `art/references/bosses/<slug>/` | 設定表、姿勢、`sources.json` | 否 |
| 2 重製紀錄 | `art/working/bosses/<slug>/` | **必有 `KIT.md`**、bundle、Prompt | 否 |
| 3 遊戲預覽圖 | `public/draft/<slug>/` | 去 UI、可合成 PNG／圖集 | 是（預覽） |
| 4 正式發行 | `public/assets/bosses/<slug>/` + asset-manifest | 人工核准後才放 | 是（發行） |

必備旁路（仍按角色分開）：

- 規格：`docs/bosses/<id>-<slug>.md`
- 實機截圖：`docs/acceptance/<slug>/`（不是母版）
- 候選：`art/concepts/bosses/<slug>/`
- 歷史審核母圖：`art/approved/bosses/<slug>/`（**不等於**已發行）

`<slug>` 不得擅自改名。新角色未授權不得開夾。

## 現有角色（先開 KIT）

| 顯示名 | ID | 先開這份 | 狀態 |
|---|---|---|---|
| 小心心 | C001 | `art/working/bosses/xu-qiaoxin/KIT.md` | 歷史拆件，只做地圖 |
| 小灣灣 | C002 | `art/working/bosses/chiang-wanan/KIT.md` | 歷史拆件，只做地圖 |
| 小洋洋 | C003 | `art/working/bosses/shen-boyang/KIT.md` | 歷史拆件，只做地圖 |
| 問世間 | C004 | `art/working/bosses/wen-shijian/KIT.md` | 可玩預覽圖集 |
| 魯彥彥 | C005 | （沒有素材夾） | 僅命名 |
| 辣台妹 | C006 | `art/working/bosses/cai-yingwen/KIT.md` | 四層已對齊，可打人物包 |
| 喵雅雅 | C007 | `art/working/bosses/miao-yaya/KIT.md` | 可玩預覽；本輪三張去字圖 |
| 韓小魚 | C008 | `art/working/bosses/han-xiaoyu/KIT.md` | 可玩預覽；兩張去背人像與夜間廣場 |

## 新角色怎麼開夾

未獲使用者點名授權：停止。  
已授權後：

```bat
npm.cmd run scaffold:character-kit -- --id=C00X --slug=the-slug --name=顯示名 --stage=code
```

會建立空的四層與 `KIT.md`，不複製其他角色的圖、不改遊戲。範本在 `art-production/templates/character-kit/`。

預覽人物包（目前 `cai`）：

```bat
npm.cmd run package:character-kit -- --character=cai
explorer downloads\character-kits
```

## Agent 禁止事項

- 不要為了整齊而移動 `xu-qiaoxin`、`chiang-wanan`、`shen-boyang` 的舊拆件。
- 不要把來源 JPG、遊戲 PNG、Prompt 丟在同一層。
- 不要把程式特效假裝成已交付的分件 PNG。
- 不要把 `approved/` 當成 released。
- 不要占用 C005、不要自創新 slug 去「對齊」尚未遷移的目標 ID。
