# C006 辣台妹｜人物封裝對照

這份是單一角色的管理入口。全角色總表見 `art/README.md`。不要把來源、重製、遊戲圖混在同一層。

| 層 | 路徑 | 放什麼 | 遊戲會載入？ |
|---|---|---|---|
| 你提供的原圖 | `art/references/bosses/cai-yingwen/` | 四張技能設定表＋三姿勢半身 | 否 |
| 重製紀錄 | `art/working/bosses/cai-yingwen/` | bundle、Prompt、本對照表 | 否 |
| 遊戲預覽圖 | `public/draft/cai-yingwen/` | 去 UI、可合成的 PNG | 是（預覽） |
| 規格 | `docs/bosses/C006-cai-yingwen.md`、`docs/decisions/ADR-010-cai-playable.md` | 技能、限制、授權範圍 | 否 |
| 實機畫面 | `docs/acceptance/cai-yingwen/` | 選關／戰鬥／招式截圖 | 否 |
| 正式發行 | `public/assets/bosses/cai-yingwen/` + asset-manifest | 尚無；預覽 ≠ released | — |

玩家可見名稱：辣台妹。內部 slug：`cai-yingwen`。資產 ID：`C006`。C005 仍保留給魯彥彥。

## 原圖 → 重製 → 遊戲圖

| 你給的圖 | 重製產出 | 遊戲用途 |
|---|---|---|
| `three-pose-halfbody.jpg` 左：指向 | `pointing-v1.png` | 普攻／選關大頭 |
| `skill-sheet-01` A1-01～06 | `actions-v1.png`（3×2、每格 512） | 指向、講台、貓、手機、爬山、隊長 |
| `skill-sheet-01` A2 | `expressions-v1.png` | 六種表情 |
| `skill-sheet-01` A4 | `props-v1.png` | 貓、手機、背包、粉圓冰、文件、指揮特效 |
| 三姿勢＋設定表身份 | `fullbody-v1.png` | 設定全身；不當戰鬥大頭替代 |
| 指揮廳場景需求 | `office-v1.png` | 獨立背景；不含盤面／血條 |

技能文字以 ADR-010 為準，不以設定表內舊說明為準。設定表裡的國旗與假 UI 已排除，不進遊戲圖。

## 打包指令

```bat
npm.cmd run package:character-kit -- --character=cai
explorer downloads\character-kits
```

產出 `C006_辣台妹_character-kit.zip`：原圖、遊戲 PNG、重製紀錄、規格與實機截圖。ZIP 不進 Git。

完整美術交接（含共用規格與程式快照）仍用 `npm run package:art -- --character=cai`。
