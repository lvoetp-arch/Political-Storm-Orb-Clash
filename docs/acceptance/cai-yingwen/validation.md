# C006 辣台妹｜本輪驗收

日期：2026-11-20（Asia/Taipei）；基底 commit 19e2791（`improve/xu-battle-preview`）。本資料是程式／預覽驗收，不是正式美術或 P6 發行簽核。測試使用 Linux Google Chrome headless；手機尺寸模擬不是 Android／iOS 真機保證。

本輪後半改回貓／粉圓冰同一套：指揮廳與人物姿勢保留，爬山疊背包道具與三支程式箭頭，隊長在腰線加一排小剪影。不再鋪整張山景或群眾海報。

| 命令 | 本輪實際結果 |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npx vitest run` | PASS，26 files、164 tests |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:cai` | PASS，第五位對手、獨立隊友「隊長應援」、三難度、五招＋必殺兩段、真實拖曳勝／敗／重試、手機390×844與桌面1440×900；無瀏覽器／HTTP錯誤 |
| `npm run validate:assets` | PASS，283 files；正式 release 資產 0，不宣稱 release-ready |
| `npm run build` | PASS，TypeScript strict + Vite production build |

`observed.json` 為八回合實際出招記錄；各回合 windup／impact 是直接擷取遊戲 canvas。對照 `2-hike-impact.png`、`6-captain-impact.png`、`7-captain-hit-impact.png`。本輪未重跑 `test:wen`／flow／carousel／allies／team／enemy-selection／audio-mix，未跑 production preview、`package:art`、真機實測。

2026-11-20：使用者四張技能設定表與三姿勢半身已入 `art/references/bosses/cai-yingwen/`；人物封裝對照見 `art/working/bosses/cai-yingwen/KIT.md`，打包指令 `npm run package:character-kit -- --character=cai`。問世間截圖不收入辣台妹來源夾。

## 可檢查素材與已知限制

指向普攻、六動作、六表情、六道具、全身稿及獨立指揮廳已集中；實際 PNG 尺寸／SHA256／atlas 格子見 `art/working/bosses/cai-yingwen/bundle.json`。新人物 PNG 非前四人素材的替身；粉圓冰與貓奴分開演出。

手臂仍在各姿勢人物圖中，未做可旋轉的獨立肩肘骨架／PSD。表情圖集每格 512×512。指揮廳背景偏寫實，屬預覽場景層。粉圓冰與貓奴為虛構遊戲機制；設定圖短句未背書為精確史實。本輪另生成山景／群眾／空心風場環各一張（第三輪、上限三張），沒有額外付費 API；不使用現實國旗或政黨徽記。C005 仍保留給魯彥彥。正式美術品質仍待使用者驗收。山景圖上半透明天空已裁切，峰值仍偏暗，非正式 B2-R 定稿。

本輪不部署／啟用 Netlify、不合併 main；僅同步 GitHub 測試分支。
