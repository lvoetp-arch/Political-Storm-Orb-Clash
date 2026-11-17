# 政壇風暴：轉珠攻防戰 / Political Storm: Orb Clash

**P0 規劃文件包 v1.3**＋**P1 轉珠灰盒實作中**（尚未通過 P0／P1 Gate 簽核）。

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

## 三人挑戰預覽

遊戲上方人物下拉可選小心心、小灣灣（西裝→皇冠）、小洋洋（群眾集會・洋流廣場）。直接入口分別為 `/`、`/?stage=chiang`、`/?stage=shen`；選人會重開戰鬥，保留既有轉珠規則。

[小洋洋玩法與實機證據](docs/acceptance/shen/README.md)。

2026-11-17：遊戲顯示名統一為小心心／小灣灣／小洋洋。小洋洋「台北大洋流」升級為群眾三流匯聚、城市捲浪與浪花爆散；[新版畫面與驗證](docs/acceptance/names-ocean-v2/README.md)。

2026-11-17 珠子美術 v2：公民琉光／玻璃琺瑯，新輪廓、細金屬包邊與珠光浮雕；遊戲、備援與現行展示同步，v1 留作比較。

## 本地優先（2026-11-17）

未取得明確 Netlify 發布指示前，不推送遠端或部署；每輪提供 ZIP 本地測試包。詳見 [本地測試規則](LOCAL_TESTING.md)。小洋洋最新採「立院西裝 → 便服群眾」同關兩階段，第二階段保留現有群眾背景與大洋流特效；第一階段擊敗不結算勝利。

## 完整遊戲後續規劃（2026-11-17）

- [原有開發路線與待定決策](docs/development-roadmap.md)：角色／難度直接開放、組隊人數待定，本機紀錄不作解鎖條件。
- [初版音樂音效範圍](docs/gameplay-spec.md#初版聲音規格)：三首 BGM、共用音效、獨立音量，不含角色配音。
- 本輪為文件更新；以上新增流程與聲音尚未實作。GitHub 測試分支供本地測試，Netlify 發布仍須另行明確指示。
