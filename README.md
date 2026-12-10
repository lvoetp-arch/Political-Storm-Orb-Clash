

https://github.com/user-attachments/assets/ff31b621-14f3-4645-874a-d1f6481d8ed2


# 政治轉圈圈：轉珠攻防戰 / Political Storm: Orb Clash

**首頁與七位對手挑戰流程本地整合預覽**；規格基線 north-star v1.6，正式美術及發行 Gate 仍依驗收紀錄判定。

本機預覽：`npm install` 後執行 `npm run dev`（http://localhost:5173）。六種珠子使用原創公民徽記獨立 SVG／PNG，仍屬整合預覽。

`docs/north-star.md` 是產品範圍、已批准設計、命名與 Gate 的**單一真實來源**；其他文件只做細化，出入時以 north-star 為準。文件層級見 north-star「文件體系」。

## 閱讀順序
1. `docs/north-star.md`（先讀）、`AGENTS.md`
2. `docs/art-bible.md`、`docs/asset-pipeline.md`
3. G0-03：`docs/G0-03-A0-Art-Governance-and-Unfreeze-Gate-v1.0.md`、`docs/G0-03-Fictional-Names-v1.0.md`、`docs/bosses/G0-03-Boss-Art-Production-Spec-v1.2.md`
4. `docs/development-roadmap.md`、`docs/milestone-gates.md`
5. `docs/gameplay-spec.md`、`docs/character-system.md`
6. `docs/art-production-plan.md`、`docs/testing-strategy.md`、`docs/ai-execution-protocol.md`
7. `P0-ACCEPTANCE.md`

GitHub: https://github.com/lvoetp-arch/Political-Storm-Orb-Clash

## 現行珠子視覺預覽

- [六款素材、配色與灰階檢視](public/assets/orbs/civic-v2/review.html)
- [五張新版展示圖](public/showcase/index.html)（網站路徑 `/showcase/`，概念合成非實機）
- [製作來源與重建紀錄](art/reviews/civic-v2-design.md)
- [新版實機與備援驗收](docs/acceptance/civic-v2/README.md)

上述為現行展示；舊參考圖與歷史驗收圖保留追溯，包含舊符石的圖不再作為新版展示。

## 七人挑戰預覽

遊戲上方人物下拉可選小心心、小灣灣（西裝→皇冠）、小洋洋（群眾集會・洋流廣場）。直接入口分別為 `/`、`/?stage=chiang`、`/?stage=shen`；選人會重開戰鬥，保留既有轉珠規則。

[小洋洋玩法與實機證據](docs/acceptance/shen/README.md)。

2026-11-17：遊戲顯示名統一為小心心／小灣灣／小洋洋。小洋洋「台北大洋流」升級為群眾三流匯聚、城市捲浪與浪花爆散；[新版畫面與驗證](docs/acceptance/names-ocean-v2/README.md)。

2026-11-17 珠子美術 v2：公民琉光／玻璃琺瑯，新輪廓、細金屬包邊與珠光浮雕；遊戲、備援與現行展示同步，v1 留作比較。

## 本地優先（2026-11-17）

未取得明確 Netlify 發布指示前，不推送遠端或部署；每輪提供 ZIP 本地測試包。詳見 [本地測試規則](LOCAL_TESTING.md)。小洋洋最新採「立院西裝 → 便服群眾」同關兩階段，第二階段保留現有群眾背景與大洋流特效；第一階段擊敗不結算勝利。

## 完整遊戲後續規劃（2026-11-17）

- [原有開發路線與待定決策](docs/development-roadmap.md)：角色／難度直接開放、組隊人數待定，本機紀錄不作解鎖條件。
- [初版音樂音效範圍](docs/gameplay-spec.md#初版聲音規格)：三首 BGM、共用音效、獨立音量，不含角色配音。
- 首頁／大圖左右滑動選人與三難度選擇／戰鬥及結算返回已接入本地整合；完整組隊與聲音計畫尚未實作。GitHub 測試分支供本地測試，Netlify 發布仍須另行明確指示。

## 首頁與挑戰流程本地測試

更新 `improve/xu-battle-preview` 後，執行 `npm run dev -- --host 0.0.0.0`，一般入口 `/` 顯示首頁。選擇對手與難度後進戰鬥；舊 `?stage=chiang`／`?stage=shen` 分享連結仍直接進指定對手，一般難度為預設。測試不同完整流程請從 `/` 開始。

- [首頁／選角／勝敗返回的瀏覽器驗收](docs/acceptance/game-flow/README.md)
- [清爽版無字主視覺、Prompt 與來源紀錄](art/reviews/home-cover-light-v2.md)
- 轉珠核心與現有戰鬥美術保留；三難度倍率仍為本地測試值。

選人頁以大幅人物為主，可直接左右滑動／滑鼠拖曳換人；下方選難度並開始，不再顯示介紹或小選人卡。驗收指令：`npm run test:carousel`；[畫面與操作紀錄](docs/acceptance/opponent-carousel/README.md)。

紅／粉珠已拉開為暖朱紅與明亮冷粉；選人畫面延伸到頂並以浮動首頁鈕導覽，難度／開始鍵採珠光、琺瑯與細金框。[本輪視覺驗收](docs/acceptance/visual-polish/README.md)。

項目 5／6 已接入：底部可讀取招式、發動時機與效果；點「戰況紀錄」查看本場普攻、技能、反擊及各類回血來源。開啟會暫停，勝敗後也能查看，重試會清空；結算主要傷害來源統計仍是下一步。[本輪驗收](docs/acceptance/combat-feedback/README.md)。

出招橫幅與結算受傷來源統計本地初版：[驗收紀錄](docs/acceptance/ending-feedback/README.md)。不改轉珠／技能數值；尚未部署 Netlify。

三人隊伍本地初版：選對手／難度後，從現有對戰人物五種造型選三人出戰，保留最後有效隊伍；目前隊員仍共用戰力，獨立能力另做。[驗收紀錄](docs/acceptance/three-member-team/README.md)。

下一階段規格：[PR-005：六種功能珠、隊員專長與主動技能](docs/work-items/PR-005-player-specialties-and-skills.md)。2026-11-18 已接上本地能力初版；倍率與冷卻為試玩值。

隊員技能：短按七人卡片施放，長按查看遊戲內小提示（放開不施放）；專長珠傷害 +25%。[能力驗收](docs/acceptance/player-abilities/README.md)。不部署 Netlify。

2026-11-18：隊友來源已更正為小心心、小灣灣西裝／皇冠、小洋洋西裝／便服，卡面／出戰席／戰鬥頭像同源；選隊與挑戰底部按鈕改珠光金框及寶石紫藍。[驗收](docs/acceptance/opponent-allies/README.md)。

戰鬥介面：七人卡對齊珠盤外框，可用技能整圈發光；暫停後可選繼續遊戲或回到選單。[觸控驗收](docs/acceptance/battle-touch/README.md)。
