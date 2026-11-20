# C006 辣台妹｜本輪驗收

日期：2026-11-19（Asia/Taipei）；基底 commit 46189d2（`improve/xu-battle-preview`）。本資料是程式／預覽驗收，不是正式美術或 P6 發行簽核。測試使用 Linux Google Chrome headless；手機尺寸模擬不是 Android／iOS 真機保證。

| 命令 | 本輪實際結果 |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npx vitest run` | PASS，25 files、162 tests |
| `npm run test:cai` | PASS，第五位對手、獨立隊友「隊長應援」、三難度、五招＋必殺兩段、真實拖曳勝／敗／重試、手機390×844與桌面1440×900；無瀏覽器／HTTP錯誤 |
| `npm run test:wen` | PASS，問世間在七造型選隊下仍可完整走完 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:flow` | PASS，五位×三難度共15個入口、返回、重入與首頁 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:carousel` | PASS，五位真人物素材、邊界在第五位、鍵盤 End 到辣台妹 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:allies` | PASS，七造型含辣台妹・台灣隊長 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:team` | PASS，七造型三人選隊 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/local/bin/google-chrome npm run test:enemy-selection` | PASS，五位困難對手預告鎖定 |
| `npm run test:audio-mix` | PASS，含爬山／貓奴／粉圓冰／隊長蓄勢與強攻 PCM |
| `npm run validate:assets` | PASS，256 files；正式 release 資產 0，不宣稱 release-ready |
| `npm run build` | PASS，TypeScript strict + Vite production build |

`observed.json` 為八回合實際出招記錄；各回合 windup／impact 是直接擷取遊戲 canvas。本輪未跑 production preview、`package:art`、真機實測。

2026-11-20：使用者四張技能設定表與三姿勢半身已入 `art/references/bosses/cai-yingwen/`；人物封裝對照見 `art/working/bosses/cai-yingwen/KIT.md`，打包指令 `npm run package:character-kit -- --character=cai`。問世間截圖不收入辣台妹來源夾。

## 可檢查素材與已知限制

指向普攻、六動作、六表情、六道具、全身稿及獨立指揮廳已集中；實際 PNG 尺寸／SHA256／atlas 格子見 `art/working/bosses/cai-yingwen/bundle.json`。新人物 PNG 非前四人素材的替身；粉圓冰與貓奴分開演出。

手臂仍在各姿勢人物圖中，未做可旋轉的獨立肩肘骨架／PSD。表情圖集每格 512×512。指揮廳背景偏寫實，屬預覽場景層。粉圓冰與貓奴為虛構遊戲機制；設定圖短句未背書為精確史實。六次生成分兩輪各三張，沒有額外付費 API；不使用現實國旗或政黨徽記。C005 仍保留給魯彥彥。正式美術品質仍待使用者驗收。

本輪不部署／啟用 Netlify、不合併 main；僅同步 GitHub 測試分支。
