# 美術角色怎麼放

本地資料夾看起來亂，是因為來源、重製、遊戲圖、正式發行混在一起。**不要搬既有角色資料夾**；之後每個角色都用同一套四層。

## 四層（每個角色都一樣）

| 層 | 路徑 | 放什麼 | 遊戲會載入？ |
|---|---|---|---|
| 1 你給的原圖 | `art/references/bosses/<slug>/` | 設定表、姿勢參考、來源雜湊 | 否 |
| 2 重製紀錄 | `art/working/bosses/<slug>/` | Prompt、bundle、KIT 對照 | 否 |
| 3 遊戲預覽圖 | `public/draft/<slug>/` | 去 UI、可合成的 PNG | 是（預覽） |
| 4 正式發行 | `public/assets/bosses/<slug>/` + `art-production/07_asset_registry/asset-manifest.json` | 人工核准後才放 | 是（發行） |

其他位置：

- `art/concepts/bosses/<slug>/`：候選，還沒進遊戲
- `art/approved/bosses/<slug>/`：歷史審核母圖；**不等於**已發行
- `docs/bosses/C00X-<slug>.md`：技能與交付規格
- `docs/acceptance/<slug>/`：實機截圖，不是可拆層母版

`<slug>` 不要改：`xu-qiaoxin`、`chiang-wanan`、`shen-boyang`、`wen-shijian`、`cai-yingwen`。顯示名稱見 `docs/G0-03-Fictional-Names-v1.0.md`。

## 現有角色入口

| 顯示名 | ID | 原圖 | 對照／紀錄 | 遊戲預覽圖 |
|---|---|---|---|---|
| 小心心 | C001 | `art/references/bosses/xu-qiaoxin/` | `art/working/bosses/xu-qiaoxin/` | `public/draft/` 既有議場圖 |
| 小灣灣 | C002 | `art/references/bosses/chiang-wanan/` | `art/working/bosses/chiang-wanan/` | `public/draft/` 西裝／皇冠 |
| 小洋洋 | C003 | `art/references/bosses/shen-boyang/` | `art/working/bosses/shen-boyang/` | `public/draft/` 立院／群眾 |
| 問世間 | C004 | `art/references/bosses/wen-shijian/` | `art/working/bosses/wen-shijian/` | `public/draft/wen-shijian/` |
| 辣台妹 | C006 | `art/references/bosses/cai-yingwen/` | `art/working/bosses/cai-yingwen/KIT.md` | `public/draft/cai-yingwen/` |

魯彥彥（C005）僅命名，還沒有素材夾。

## 單一角色封裝包

只想帶走「這個人物的原圖＋重製＋遊戲圖」：

```bat
npm.cmd run package:character-kit -- --character=cai
explorer downloads\character-kits
```

目前支援 `--character=cai`。ZIP 寫到 `downloads/character-kits/`，不進 Git。

若要把共用規格、程式快照一併交給新美術 session，仍用 `npm run package:art -- --character=cai`。
