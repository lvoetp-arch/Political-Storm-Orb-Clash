# C004 問世間｜本輪驗收

日期：2026-11-19（Asia/Taipei）；基底 commit 48a4f14。本資料是程式／預覽驗收，不是正式美術或 P6 發行簽核。測試使用 Linux Chromium；手機尺寸模擬不是 Android／iOS 真機保證。

| 命令 | 本輪實際結果 |
|---|---|
| `npm run build` | PASS，TypeScript strict + Vite production build |
| `npm test -- --reporter=dot` | PASS，23 files、151 tests |
| `npm run test:wen` | PASS，第四位對手、獨立隊友與技能、三難度、五招＋必殺兩段、真實拖曳勝／敗／重試、手機390×844與桌面1440×900；無瀏覽器／HTTP錯誤 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:flow -- --production` | PASS，四位×三難度共12個入口、返回、重入與首頁；舊 stdout 寫9已修正文案，實際迴圈為4×3 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:portrait-team` | PASS，393×740、390×650、360×568、320×480，一頁選隊、六造型、保留橫捲／選擇、直式保護及暫停恢復；桌面正常 |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:carousel -- --production` | PASS，四位真人物素材、實際觸控中間位移／吸附／邊界、快速切換、滑鼠／鍵盤End到問世間、減少動畫、正確關卡／難度與離開清理 |
| `node tests/e2e/context-recovery.mjs --wen` | PASS，第四位 backing-store／cached surface loss、人物頭像重建、尺寸恢復、五回合操作、音訊重建及直橫切換 |
| `node tests/e2e/music-continuity.mjs --wen` | PASS，三次真實消珠，BGM source started=1、stopped=0，音量不被消珠音效改動；主執行緒忙850ms時音訊時鐘仍前進 |
| `npm run test:audio-mix` | PASS，原音效＋問世間五種行動的起手／命中實際PCM非靜音、各cue低於clipping、保留+10dB音效／+15dB音樂，不duck背景 |
| `npm run validate:assets` | PASS，249檔；正式release資產0，不宣稱release-ready |
| `npm run test:asset-inventory` | PASS，破損目錄／遺漏引用／空清單負向測試均正確拒絕 |
| `npm run package:art -- --character=wen` | PASS，C004_問世間_art-handoff.zip；含實際六張PNG、bundle、Prompt、現行程式／規格與本輪截圖，逐檔雜湊 |

`observed.json` 為八回合實際出招與HP／障礙記錄；各回合 windup／impact 是直接擷取遊戲canvas，並非假UI示意。其餘完整頁面截圖包含可互動HTML按鈕。

首次五招截圖測試曾因全頁截圖時間超過短命中階段而錯過等待；已改為即時擷取真實canvas再檢查，完整流程通過。輪播第一次production檢查與重建dist同時進行造成資源競態；於建置完成後獨立重跑全部通過，後續production驗收應先完成build再啟動。

## 可檢查素材與已知限制

全身、持麥、六動作、六表情、六道具及獨立議場已集中；實際PNG尺寸／SHA256／atlas格子見 `art/working/bosses/wen-shijian/bundle.json`。新人物PNG非前三人素材的替身；送禮與行李箱分開演出。

手臂仍在各姿勢人物圖中，未做可旋轉的獨立肩肘骨架／PSD。表情圖集每格512×512，並非2048px各自精修母版；不是每格表情都已在本輪遊戲中輪播。禮物為虛構通用占位，歷史道具未查核；候選引述未背書為精確史實。六次生成分兩輪各三張，沒有額外付費API；正式美術品質仍待使用者驗收。

本輪不部署／啟用Netlify、不合併main；僅同步 `improve/xu-battle-preview` 測試分支。
