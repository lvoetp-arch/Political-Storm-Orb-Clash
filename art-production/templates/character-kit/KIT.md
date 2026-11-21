# <ID> <顯示名>｜人物封裝對照

先填這份，再生成或搬檔。不要把來源、重製、遊戲圖放在同一層。

| 層 | 路徑 | 放什麼 | 遊戲會載入？ |
|---|---|---|---|
| 你提供的原圖 | `art/references/bosses/<slug>/` | 設定表、姿勢、`sources.json` | 否 |
| 重製紀錄 | `art/working/bosses/<slug>/` | 本對照、bundle、Prompt | 否 |
| 遊戲預覽圖 | `public/draft/<slug>/` | 去 UI 的 PNG／圖集 | 是（預覽） |
| 規格 | `docs/bosses/<ID>-<slug>.md` | 技能、限制、授權 | 否 |
| 實機畫面 | `docs/acceptance/<slug>/` | 截圖，不是母版 | 否 |
| 正式發行 | `public/assets/bosses/<slug>/` | 尚無則留空 | 人工核准後 |

玩家可見名稱：<顯示名>。slug：`<slug>`。stage：`<stage>`。

## 原圖 → 重製 → 遊戲圖

| 你給的圖 | 重製產出 | 遊戲用途 |
|---|---|---|
| （設定表／姿勢） | `pointing-v1.png` 或同等半身 | 普攻／選關 |
| （動作格） | `actions-v1.png` | 戰鬥姿勢圖集 |
| （表情格） | `expressions-v1.png` | 表情圖集 |
| （道具格） | `props-v1.png` | 可疊加道具；不是 PSD 分件 |
| （場景） | `*-v1.png` 背景 | 獨立背景，不含盤面／血條 |

未做成 PNG 的招式運動寫在 `src/ui/<stage>Presentation.ts`，不要在 KIT 裡宣稱已有分件特效。

## 打包

若已列入 `scripts/package-character-kit.mjs`：

```bat
npm.cmd run package:character-kit -- --character=<stage>
```
